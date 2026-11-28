import type { OrderEventData, OrderStatus } from "@yallakora/contracts";

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

function truncateText(value: unknown, maxLength: number): string {
  const text = String(value ?? "").trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value ?? "");
  }

  return date.toLocaleString("ar-EG", {
    timeZone: process.env.TZ || "Africa/Cairo",
  });
}

function formatPaymentMethod(method: string): string {
  switch (method) {
    case "INSTAPAY":
      return "إنستا باي (InstaPay)";
    case "VODAFONE_CASH":
      return "فودافون كاش (Vodafone Cash)";
    default:
      return escapeHtml(method);
  }
}

export function formatConfirmedOrder(order: OrderEventData): string {
  const items = Array.isArray(order.items) ? order.items : [];
  const maxDisplayedItems = 40;
  const displayedItems = items.slice(0, maxDisplayedItems);

  const itemsText = displayedItems
    .map(
      (item, index) =>
        `${index + 1}. <b>${escapeHtml(truncateText(item.productTitle, 120))}</b> ` +
        `(الكمية: ${item.quantity}) - ${item.priceAtBuy} ج`,
    )
    .join("\n");

  const extraItemsNote =
    items.length > maxDisplayedItems
      ? `\n... وعدد ${items.length - maxDisplayedItems} منتجات أخرى`
      : "";

  return (
    `📦 <b>طلب مؤكد وجاهز للتجهيز #${order.id}</b>\n\n` +
    `👤 <b>العميل:</b> ${escapeHtml(truncateText(order.customerName, 100))}\n` +
    `📞 <b>الهاتف:</b> ${escapeHtml(truncateText(order.customerPhone, 30))}\n` +
    `📍 <b>العنوان:</b> ${escapeHtml(truncateText(order.address, 250))}\n` +
    `💳 <b>طريقة الدفع:</b> ${formatPaymentMethod(order.paymentMethod)}\n` +
    `🔢 <b>رقم التحويل:</b> <code>${escapeHtml(truncateText(order.transferNumber || "نقدي", 80))}</code>\n` +
    `📝 <b>ملاحظات:</b> ${escapeHtml(truncateText(order.notes || "لا توجد", 400))}\n\n` +
    `🛍️ <b>المنتجات للتجهيز:</b>\n${itemsText}${extraItemsNote}\n\n` +
    `💰 <b>المجموع الجزئي:</b> ${order.subtotal} ج\n` +
    `🚚 <b>رسوم التوصيل:</b> ${order.deliveryFee} ج\n` +
    `💵 <b>الإجمالي الكلي:</b> ${order.total} ج\n` +
    `📅 <b>التاريخ:</b> ${formatDate(order.createdAt)}`
  );
}

export function formatOrderStatus(
  order: OrderEventData,
  previousStatus: OrderStatus,
  newStatus: OrderStatus,
): string {
  return (
    `🔄 <b>تحديث حالة الطلب #${order.id}</b>\n\n` +
    `👤 <b>العميل:</b> ${escapeHtml(truncateText(order.customerName, 100))}\n` +
    `⚡ <b>الحالة السابقة:</b> ${escapeHtml(previousStatus)}\n` +
    `✅ <b>الحالة الجديدة:</b> <b>${escapeHtml(newStatus)}</b>\n` +
    `💵 <b>إجمالي الطلب:</b> ${order.total} ج`
  );
}

export function formatFeedback(data: {
  content: string;
  customerName?: string | null;
  phone?: string | null;
  createdAt?: string;
}): string {
  return (
    `💡 <b>ملاحظة / اقتراح جديد</b>\n\n` +
    `👤 <b>المرسل:</b> ${escapeHtml(truncateText(data.customerName || "عميل زائر", 100))}\n` +
    `📞 <b>الهاتف:</b> ${escapeHtml(truncateText(data.phone || "غير متوفر", 30))}\n` +
    `💬 <b>نص الاقتراح:</b>\n${escapeHtml(truncateText(data.content, 2500))}\n\n` +
    `📅 <b>التاريخ:</b> ${formatDate(data.createdAt || new Date().toISOString())}`
  );
}
