import { NextResponse, type NextRequest } from "next/server";
import { getMockNotifications, markMockNotificationsRead } from "@/mocks/notifications.mock";

export async function GET() {
  if (process.env.USE_MOCK_DATA !== "true") {
    return NextResponse.json(
      { code: "NOT_IMPLEMENTED", message: "Notifications API backend is not configured yet." },
      { status: 501 },
    );
  }
  return NextResponse.json(getMockNotifications());
}

export async function PATCH(request: NextRequest) {
  if (process.env.USE_MOCK_DATA !== "true") {
    return NextResponse.json(
      { code: "NOT_IMPLEMENTED", message: "Notifications API backend is not configured yet." },
      { status: 501 },
    );
  }
  const body = (await request.json().catch(() => ({}))) as { ids?: string[] };
  return NextResponse.json(markMockNotificationsRead(body.ids));
}
