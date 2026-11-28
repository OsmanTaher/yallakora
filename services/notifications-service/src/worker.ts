import "dotenv/config";

import { startNotificationConsumer, closeRabbitMQ } from "./rabbitmq.js";
import { isTelegramMockMode } from "./lib/telegram.js";

async function bootstrap() {
  const mockMode = isTelegramMockMode();

  if (
    !mockMode &&
    (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID)
  ) {
    throw new Error(
      "TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required when mock mode is disabled",
    );
  }

  console.log(
    `Notifications Service starting in ${mockMode ? "MOCK (console log)" : "LIVE (Telegram Bot API)"} mode.`,
  );

  await startNotificationConsumer();
}

async function shutdown(signal: string) {
  console.log(`${signal} received. Shutting down...`);

  await closeRabbitMQ();

  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

bootstrap().catch((error) => {
  console.error("Notifications Service startup failed:", error);
  process.exit(1);
});
