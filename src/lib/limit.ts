import "server-only";

// Counts requests per visitor and hour, in this server's memory.
export function hourLimit(most: number) {
  const visits = new Map<string, { until: number; count: number }>();
  return (request: Request) => {
    const who = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown", now = Date.now();
    if (visits.size > 5000) for (const [key, v] of visits) if (v.until < now) visits.delete(key);
    const visit = visits.get(who);
    if (!visit || visit.until < now) { visits.set(who, { until: now + 3_600_000, count: 1 }); return false; }
    return ++visit.count > most;
  };
}
