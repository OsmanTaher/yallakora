import amqp from "amqplib";
import type { ChannelModel, ConfirmChannel } from "amqplib";
import { prisma } from "./prisma.js";

const EXCHANGE = "yallakora.events";
const QUEUE = "orders-service.notifications";
const ROUTING_KEYS = [
  "notifications.telegram_message.sent",
  "notifications.telegram_message.deleted",
];

let connection: ChannelModel | undefined;
let channel: ConfirmChannel | undefined;
let isPublishing = false;
let publisherInterval: NodeJS.Timeout | undefined;

export async function connectRabbitMQ(): Promise<void> {
  const rabbitUrl = process.env.RABBITMQ_URL;
  if (!rabbitUrl) {
    console.warn("RABBITMQ_URL is not set, skipping RabbitMQ connection.");
    return;
  }

  try {
    connection = await amqp.connect(rabbitUrl);
    channel = await connection.createConfirmChannel();

    await channel.assertExchange(EXCHANGE, "topic", { durable: true });

    await channel.assertQueue(QUEUE, { durable: true });
    for (const rk of ROUTING_KEYS) {
      await channel.bindQueue(QUEUE, EXCHANGE, rk);
    }

    await channel.prefetch(5);

    await channel.consume(
      QUEUE,
      async (msg) => {
        if (!msg) return;

        try {
          const content = JSON.parse(msg.content.toString("utf8"));
          const eventType = content.eventType;
          const data = content.data;

          if (eventType === "notifications.telegram_message.sent") {
            const { orderId, telegramMessageId } = data;
            if (orderId && telegramMessageId) {
              await prisma.order.update({
                where: { id: orderId },
                data: { telegramMessageId },
              });
              console.log(
                `Updated Order #${orderId} with telegramMessageId: ${telegramMessageId}`,
              );
            }
          } else if (eventType === "notifications.telegram_message.deleted") {
            const { orderId } = data;
            if (orderId) {
              await prisma.order.update({
                where: { id: orderId },
                data: { telegramMessageId: null },
              });
              console.log(`Cleared telegramMessageId for Order #${orderId}`);
            }
          }

          channel?.ack(msg);
        } catch (err) {
          console.error(
            "Error processing notification response in Orders Service:",
            err,
          );
          channel?.nack(msg, false, false);
        }
      },
      { noAck: false },
    );

    console.log("Orders Service RabbitMQ connected and subscribed.");

    publisherInterval = setInterval(() => {
      void processOutbox();
    }, 1500);
  } catch (error) {
    console.error("Failed to connect to RabbitMQ in Orders Service:", error);
  }
}

export async function triggerOutboxPublish(): Promise<void> {
  setImmediate(() => {
    void processOutbox();
  });
}

export async function processOutbox(): Promise<void> {
  if (isPublishing || !channel) return;
  isPublishing = true;

  try {
    const pendingEvents = await prisma.outboxEvent.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 20,
    });

    for (const event of pendingEvents) {
      try {
        const payloadBuffer = Buffer.from(JSON.stringify(event.payload));

        channel.publish(EXCHANGE, event.eventType, payloadBuffer, {
          persistent: true,
          contentType: "application/json",
          messageId: event.id,
          timestamp: Date.now(),
        });

        await channel.waitForConfirms();

        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
          },
        });
      } catch (pubErr: any) {
        console.error(`Failed to publish outbox event ${event.id}:`, pubErr);
        const retryCount = event.retryCount + 1;
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            retryCount,
            status: retryCount > 5 ? "FAILED" : "PENDING",
            lastError: pubErr?.message || "Publish error",
          },
        });
      }
    }
  } catch (error) {
    console.error("Error in processOutbox:", error);
  } finally {
    isPublishing = false;
  }
}

export async function closeRabbitMQ(): Promise<void> {
  if (publisherInterval) {
    clearInterval(publisherInterval);
  }
  try {
    await channel?.close();
  } catch {}
  try {
    await connection?.close();
  } catch {}
}
