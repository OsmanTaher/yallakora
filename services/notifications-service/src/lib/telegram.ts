interface TelegramResponse<T> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

interface TelegramMessage {
  message_id: number;
}

const TELEGRAM_MAX_MESSAGE_LENGTH = 4096;

function normalizeEnvValue(value?: string): string {
  if (!value) return "";
  return value
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
}

export function isTelegramMockMode(): boolean {
  const isExplicitMock =
    process.env.TELEGRAM_MOCK === "true" ||
    process.env.TELEGRAM_TEST_MODE === "true" ||
    process.env.NODE_ENV === "test";

  const token = normalizeEnvValue(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = normalizeEnvValue(process.env.TELEGRAM_CHAT_ID);

  const isMissingCredentials =
    !token ||
    !chatId ||
    token.includes("CHANGE_ME") ||
    chatId.includes("CHANGE_ME");

  return isExplicitMock || isMissingCredentials;
}

function getTelegramConfig(): { token: string; chatId: string } {
  const token = normalizeEnvValue(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = normalizeEnvValue(process.env.TELEGRAM_CHAT_ID);

  if (
    !token ||
    !chatId ||
    token.includes("CHANGE_ME") ||
    chatId.includes("CHANGE_ME")
  ) {
    throw new Error("Telegram credentials are not configured");
  }

  return { token, chatId };
}

async function telegramRequest<T>(
  method: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { token } = getTelegramConfig();

  const response = await fetch(
    `https://api.telegram.org/bot${token}/${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    },
  );

  const rawText = await response.text();
  let result: TelegramResponse<T>;

  try {
    result = JSON.parse(rawText) as TelegramResponse<T>;
  } catch {
    throw new Error(
      `Telegram ${method} returned non-JSON response (HTTP ${response.status})`,
    );
  }

  if (!response.ok || !result.ok || result.result === undefined) {
    throw new Error(
      result.description ||
        `Telegram ${method} failed (HTTP ${response.status})`,
    );
  }

  return result.result;
}

function stripHtmlTags(text: string): string {
  return text.replace(/<[^>]+>/g, "");
}

export async function sendTelegramMessage(text: string): Promise<number> {
  if (isTelegramMockMode()) {
    const mockId = Math.floor(Math.random() * 900000) + 100000;
    console.log(
      `[Telegram Mock Mode - Message Sent #${mockId}]:\n${text}\n-------------------`,
    );
    return mockId;
  }

  const { chatId } = getTelegramConfig();

  if (text.length > TELEGRAM_MAX_MESSAGE_LENGTH) {
    const plainFallback =
      stripHtmlTags(text).slice(0, TELEGRAM_MAX_MESSAGE_LENGTH - 20) +
      "\n... (تم اختصار الرسالة)";
    const result = await telegramRequest<TelegramMessage>("sendMessage", {
      chat_id: chatId,
      text: plainFallback,
    });
    return result.message_id;
  }

  const result = await telegramRequest<TelegramMessage>("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
  });

  return result.message_id;
}

export async function deleteTelegramMessage(messageId: number): Promise<void> {
  if (isTelegramMockMode()) {
    console.log(`[Telegram Mock Mode - Message Deleted #${messageId}]`);
    return;
  }

  const { chatId } = getTelegramConfig();

  try {
    await telegramRequest<boolean>("deleteMessage", {
      chat_id: chatId,
      message_id: messageId,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : "";
    if (
      msg.includes("message to delete not found") ||
      msg.includes("message can't be deleted")
    ) {
      console.warn(`Telegram message #${messageId} skipped deletion (${msg}).`);
      return;
    }
    throw error;
  }
}
