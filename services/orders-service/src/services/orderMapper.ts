export function mapOrderToResponse(order: any) {
  if (!order) return null;

  return {
    id: order.id,
    userId: order.userId,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    user: {
      name: order.customerName,
      phone: order.customerPhone,
      email: order.customerEmail,
      role: "CUSTOMER",
    },
    address: order.address,
    notes: order.notes,
    adminNote: order.adminNote,
    paymentMethod: order.paymentMethod,
    transferNumber: order.transferNumber,
    isPaid: order.isPaid,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    status: order.status,
    source: order.source,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    telegramMessageId: order.telegramMessageId,
    items: (order.items || []).map((item: any) => ({
      id: item.id,
      orderId: item.orderId,
      productId: item.productId,
      bookId: item.productId,
      productCode: item.productCode,
      productTitle: item.productTitle,
      productImage: item.productImage,
      quantity: item.quantity,
      priceAtBuy: item.priceAtBuy,
      book: {
        code: item.productCode,
        title: item.productTitle,
        image: item.productImage,
        price: item.priceAtBuy,
      },
    })),
  };
}

export function buildOrderEventData(order: any) {
  return {
    id: order.id,
    userId: order.userId,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    address: order.address,
    notes: order.notes,
    paymentMethod: order.paymentMethod,
    transferNumber: order.transferNumber,
    isPaid: order.isPaid,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    status: order.status,
    source: order.source,
    createdAt:
      order.createdAt instanceof Date
        ? order.createdAt.toISOString()
        : String(order.createdAt),
    telegramMessageId: order.telegramMessageId ?? null,
    items: (order.items || []).map((item: any) => ({
      productId: item.productId,
      productCode: item.productCode,
      productTitle: item.productTitle,
      productImage: item.productImage,
      quantity: item.quantity,
      priceAtBuy: item.priceAtBuy,
    })),
  };
}
