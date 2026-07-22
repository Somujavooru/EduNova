import { NextResponse } from "next/server";
import { sendLoginAlertEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Capture IP and User Agent safely
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "Unknown";
    const userAgent = request.headers.get("user-agent") || "Unknown Browser/Device";

    const result = await sendLoginAlertEmail(email, name, ip, userAgent);

    if (result.success) {
      return NextResponse.json({ success: true, message: "Login alert email sent" });
    } else {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("[Email API] Login alert email error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
