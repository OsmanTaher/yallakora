const catalogUrl = (process.env.CATALOG_SERVICE_URL ?? "http://localhost:5002").replace(/\/+$/, "");
const internalSecret = process.env.INTERNAL_SERVICE_SECRET ?? "";

function getHeaders() {
  return {
    "Content-Type": "application/json",
    "x-internal-service-secret": internalSecret,
  };
}

export interface ReservedItemSnapshot {
  productId: string;
  productCode: string;
  productTitle: string;
  productImage: string;
  quantity: number;
  priceAtBuy: number;
}

export async function reserveInventoryInCatalog(
  reservationId: string,
  items: { productId: string; quantity: number }[],
  orderId?: number,
): Promise<{ reservationId: string; items: ReservedItemSnapshot[] }> {
  const res = await fetch(`${catalogUrl}/internal/inventory/reserve`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ reservationId, orderId, items }),
    signal: AbortSignal.timeout(10000),
  });

  const json = (await res.json()) as {
    success: boolean;
    message?: string;
    data?: { reservationId: string; items: ReservedItemSnapshot[] };
  };

  if (!res.ok || !json.success || !json.data) {
    throw new Error(json.message || "Failed to reserve inventory in Catalog Service");
  }

  return json.data;
}

export async function commitReservationInCatalog(
  reservationId: string,
  orderId?: number,
): Promise<void> {
  try {
    await fetch(`${catalogUrl}/internal/inventory/commit`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ reservationId, orderId }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("Failed to commit reservation in Catalog:", err);
  }
}

export async function releaseReservationInCatalog(
  reservationId: string,
): Promise<void> {
  try {
    await fetch(`${catalogUrl}/internal/inventory/release`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ reservationId }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("Failed to release reservation in Catalog:", err);
  }
}

export async function restoreStockInCatalog(
  items: { productId: string; quantity: number }[],
): Promise<void> {
  try {
    await fetch(`${catalogUrl}/internal/inventory/restore`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ items }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("Failed to restore stock in Catalog:", err);
  }
}

export async function fetchCatalogStats(): Promise<{
  totalProducts: number;
  totalStock: number;
}> {
  try {
    const res = await fetch(`${catalogUrl}/internal/stats`, {
      method: "GET",
      headers: getHeaders(),
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: { totalProducts: number; totalStock: number };
      };
      if (json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.error("Failed to fetch catalog stats:", err);
  }

  return { totalProducts: 0, totalStock: 0 };
}
