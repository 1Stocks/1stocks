import { findCatalogInstrument } from "@/server/trading-profile";
import {
  createLiveActivity,
  initialLiveActivity,
  liveActivityDelayMs,
  type LiveActivityEvent,
} from "@/features/buy-stock/model/live-activity";
import { readMockLiveActivityEnabled } from "@/features/buy-stock/model/live-activity-flag";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
  "X-Accel-Buffering": "no",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ symbol: string }> },
): Promise<Response> {
  if (!readMockLiveActivityEnabled()) return new Response(null, { status: 404 });
  const { symbol } = await params;
  if (!findCatalogInstrument(symbol)) return new Response(null, { status: 404 });

  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const stop = () => {
    if (closed) return;
    closed = true;
    if (timer !== undefined) clearTimeout(timer);
  };

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: LiveActivityEvent) => {
        if (closed) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };
      const now = Date.now();
      for (const event of initialLiveActivity(Math.random, now)) {
        send({ ...event, id: crypto.randomUUID() });
      }
      const schedule = () => {
        timer = setTimeout(
          () => {
            send(
              createLiveActivity({
                random: Math.random,
                at: new Date().toISOString(),
                id: crypto.randomUUID(),
              }),
            );
            if (!closed) schedule();
          },
          liveActivityDelayMs(Math.random, process.env.MOCK_LIVE_ACTIVITY_INTERVAL_MS),
        );
      };
      schedule();
      request.signal.addEventListener("abort", () => {
        stop();
        try {
          controller.close();
        } catch {
          // The stream is already closed when the client disconnects.
        }
      });
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, { headers });
}
