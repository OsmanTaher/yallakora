export type EventEnvelope<TType extends string, TData> = {
  eventId: string;
  eventType: TType;
  occurredAt: string;
  version: 1;
  data: TData;
};

export type OrderStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export type OrderSource = "STOREFRONT" | "CASHIER";

export type PaymentMethod = "INSTAPAY" | "VODAFONE_CASH";

export interface OrderItemSnapshot {
  productId: string;
  productCode: string;
  productTitle: string;
  productImage: string;
  quantity: number;
  priceAtBuy: number;
}

export interface OrderEventData {
  id: number;
  userId: string;

  customerName: string;
  customerPhone: string;
  customerEmail: string;

  address: string;
  notes: string | null;

  paymentMethod: PaymentMethod;
  transferNumber: string;
  isPaid: boolean;

  subtotal: number;
  deliveryFee: number;
  total: number;

  status: OrderStatus;
  source: OrderSource;

  createdAt: string;
  telegramMessageId: number | null;

  items: OrderItemSnapshot[];
}

export type OrderConfirmedEvent = EventEnvelope<
  "orders.confirmed",
  {
    order: OrderEventData;
  }
>;

export type OrderStatusChangedEvent = EventEnvelope<
  "orders.status_changed",
  {
    order: OrderEventData;
    previousStatus: OrderStatus;
    newStatus: OrderStatus;
  }
>;

export type FeedbackSubmittedEvent = EventEnvelope<
  "feedback.submitted",
  {
    content: string;
    customerName?: string | null;
    phone?: string | null;
    createdAt?: string;
  }
>;

export type TelegramMessageSentEvent = EventEnvelope<
  "notifications.telegram_message.sent",
  {
    orderId: number;
    telegramMessageId: number;
  }
>;

export type TelegramMessageDeletedEvent = EventEnvelope<
  "notifications.telegram_message.deleted",
  {
    orderId: number;
    telegramMessageId: number;
  }
>;

export type NotificationEvent =
  | OrderConfirmedEvent
  | OrderStatusChangedEvent
  | FeedbackSubmittedEvent;
