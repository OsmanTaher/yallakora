const authUrl = (process.env.AUTH_SERVICE_URL ?? "http://localhost:5001").replace(/\/+$/, "");
const internalSecret = process.env.INTERNAL_SERVICE_SECRET ?? "";

export async function fetchAuthStats(): Promise<{ totalUsers: number }> {
  try {
    const res = await fetch(`${authUrl}/internal/stats`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-internal-service-secret": internalSecret,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: { totalUsers: number };
      };
      if (json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.error("Failed to fetch auth stats:", err);
  }

  return { totalUsers: 0 };
}
