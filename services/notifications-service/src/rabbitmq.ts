import amqp from "amqplib";
import type { ChannelModel, ConfirmChannel, ConsumeMessage } from "amqplib";

import type {
  NotificationEvent,
  TelegramMessageSentEvent,
  TelegramMessageDeletedEvent,
} from "@yallakora/contracts";

import {
  formatConfirmedOrder,
  formatOrderStatus,
  formatFeedback,
} from "./formatters.js";

import { sendTelegramMessage, deleteTelegramMessage } from "./lib/telegram.js";

const EXCHANGE = "yallakora.events";
const DLX = "yallakora.notifications.dlx";

const QUEUE = "notifications-service.events";
const DLQ = "notifications-service.events.dlq";

const ROUTING_KEYS = [
  "orders.confirmed",
  "orders.status_changed",
  "feedback.submitted",
];

const MAX_RETRIES = 3;
const CONNECT_MAX_ATTEMPTS = 10;

let connection: ChannelModel | undefined;
let channel: ConfirmChannel | undefined;
let isShuttingDown = false;

const sentMessageCache = new Map<string, number>();

function rememberSentMessage(eventId: string, messageId: number): void {
  if (sentMessageCache.size >= 500) {
    const oldestKey = sentMessageCache.keys().next().value;
    if (oldestKey) sentMessageCache.delete(oldestKey);
  }
  sentMessageCache.set(eventId, messageId);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createEvent<TType extends string, TData>(
  eventType: TType,
  data: TData,
) {
  return {
    eventId: crypto.randomUUID(),
    eventType,
    occurredAt: new Date().toISOString(),
    version: 1 as const,
    data,
  };
}

async function publishEvent(
  target: ConfirmChannel,
  event: TelegramMessageSentEvent | TelegramMessageDeletedEvent,
): Promise<void> {
  target.publish(
    EXCHANGE,
    event.eventType,
    Buffer.from(JSON.stringify(event)),
    {
      persistent: true,
      contentType: "application/json",
      messageId: event.eventId,
      timestamp: Date.now(),
    },
  );

  await target.waitForConfirms();
}

async function handleEvent(
  target: ConfirmChannel,
  event: NotificationEvent,
): Promise<void> {
  switch (event.eventType) {
    case "orders.confirmed": {
      const { order } = event.data;

      if (order.source === "CASHIER") return;

      let messageId = sentMessageCache.get(event.eventId);
      if (messageId === undefined) {
        messageId = await sendTelegramMessage(formatConfirmedOrder(order));
        rememberSentMessage(event.eventId, messageId);
      }

      const sentEvent = createEvent("notifications.telegram_message.sent", {
        orderId: order.id,
        telegramMessageId: messageId,
      });

      await publishEvent(target, sentEvent);
      sentMessageCache.delete(event.eventId);
      break;
    }

    case "orders.status_changed": {
      const { order, previousStatus, newStatus } = event.data;

      if (order.source === "CASHIER") return;

      if (newStatus === "CONFIRMED") return;

      if (newStatus === "CANCELLED") {
        if (order.telegramMessageId) {
          await deleteTelegramMessage(order.telegramMessageId);

          const deletedEvent = createEvent(
            "notifications.telegram_message.deleted",
            {
              orderId: order.id,
              telegramMessageId: order.telegramMessageId,
            },
          );

          await publishEvent(target, deletedEvent);
        }

        return;
      }

      await sendTelegramMessage(
        formatOrderStatus(order, previousStatus, newStatus),
      );

      break;
    }

    case "feedback.submitted": {
      await sendTelegramMessage(formatFeedback(event.data));
      break;
    }
  }
}

function getRetryCount(message: ConsumeMessage): number {
  const customCount = message.properties.headers?.["x-retry-count"];
  if (typeof customCount === "number" && Number.isFinite(customCount)) {
    return customCount;
  }
  const xDeath = message.properties.headers?.["x-death"];
  if (
    Array.isArray(xDeath) &&
    xDeath.length > 0 &&
    typeof xDeath[0].count === "number"
  ) {
    return xDeath[0].count;
  }
  return 0;
}

async function processMessage(
  target: ConfirmChannel,
  message: ConsumeMessage,
): Promise<void> {
  let event: NotificationEvent;

  try {
    event = JSON.parse(message.content.toString("utf8")) as NotificationEvent;

    if (
      !event ||
      typeof event.eventType !== "string" ||
      typeof event.eventId !== "string" ||
      event.version !== 1
    ) {
      throw new Error("Invalid event envelope");
    }

    if (!ROUTING_KEYS.includes(event.eventType)) {
      throw new Error("Unsupported notification event");
    }
  } catch (error) {
    console.error("Invalid RabbitMQ message, moving to DLQ:", error);

    target.nack(message, false, false);
    return;
  }

  try {
    await handleEvent(target, event);
    target.ack(message);
  } catch (error) {
    const currentRetries = getRetryCount(message);
    console.error(
      `Failed to process ${event.eventType} (attempt ${currentRetries + 1}/${MAX_RETRIES + 1}):`,
      error,
    );

    if (currentRetries >= MAX_RETRIES) {
      console.warn(
        `Max retries (${MAX_RETRIES}) reached for event ${event.eventId}. Routing to Dead Letter Queue (DLQ).`,
      );
      sentMessageCache.delete(event.eventId);

      target.nack(message, false, false);
    } else {
      const backoffMs = Math.min(2000 * Math.pow(2, currentRetries), 10000);
      await sleep(backoffMs);

      try {
        target.sendToQueue(QUEUE, message.content, {
          persistent: true,
          contentType: message.properties.contentType || "application/json",
          messageId: message.properties.messageId,
          timestamp: message.properties.timestamp,
          headers: {
            ...(message.properties.headers ?? {}),
            "x-retry-count": currentRetries + 1,
          },
        });
        await target.waitForConfirms();
        target.ack(message);
      } catch (requeueError) {
        console.error(
          "Failed to republish message for retry, falling back to native requeue:",
          requeueError,
        );
        try {
          target.nack(message, false, true);
        } catch {}
      }
    }
  }
}

async function connectWithRetry(rabbitUrl: string): Promise<ChannelModel> {
  for (let attempt = 1; attempt <= CONNECT_MAX_ATTEMPTS; attempt++) {
    try {
      return await amqp.connect(rabbitUrl);
    } catch (error) {
      if (attempt === CONNECT_MAX_ATTEMPTS || isShuttingDown) {
        throw error;
      }
      const delayMs = Math.min(1000 * attempt, 5000);
      console.warn(
        `RabbitMQ connection attempt ${attempt}/${CONNECT_MAX_ATTEMPTS} failed. Retrying in ${delayMs}ms...`,
      );
      await sleep(delayMs);
    }
  }
  throw new Error("Exhausted RabbitMQ connection attempts");
}

export async function startNotificationConsumer(): Promise<void> {
  const rabbitUrl = process.env.RABBITMQ_URL;

  if (!rabbitUrl) {
    throw new Error("RABBITMQ_URL is required");
  }

  connection = await connectWithRetry(rabbitUrl);

  connection.on("error", (err) => {
    if (!isShuttingDown) {
      console.error("RabbitMQ connection error in Notifications Service:", err);
    }
  });

  connection.on("close", () => {
    if (!isShuttingDown) {
      console.error(
        "RabbitMQ connection closed unexpectedly. Exiting for clean restart...",
      );
      process.exit(1);
    }
  });

  channel = await connection.createConfirmChannel();

  await channel.assertExchange(EXCHANGE, "topic", {
    durable: true,
  });

  await channel.assertExchange(DLX, "topic", {
    durable: true,
  });

  await channel.assertQueue(DLQ, {
    durable: true,
  });

  await channel.bindQueue(DLQ, DLX, "#");

  await channel.assertQueue(QUEUE, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": DLX,
    },
  });

  for (const routingKey of ROUTING_KEYS) {
    await channel.bindQueue(QUEUE, EXCHANGE, routingKey);
  }

  const prefetch = Number(process.env.RABBITMQ_PREFETCH || 3);

  await channel.prefetch(prefetch);

  await channel.consume(
    QUEUE,
    (message) => {
      if (message && channel) {
        void processMessage(channel, message);
      }
    },
    {
      noAck: false,
    },
  );

  console.log("Notifications Service started.");
  console.log(`RabbitMQ exchange: ${EXCHANGE}`);
  console.log(`Consumer queue: ${QUEUE}`);
  console.log("Subscribed to:", ROUTING_KEYS.join(", "));
}

export async function closeRabbitMQ(): Promise<void> {
  isShuttingDown = true;

  try {
    await channel?.close();
  } catch {}

  try {
    await connection?.close();
  } catch {}
}
