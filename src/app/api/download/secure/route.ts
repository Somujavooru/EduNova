import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const base64Data = formData.get("fileData") as string;
    const filename = formData.get("filename") as string;
    const type = formData.get("type") as string;

    if (!base64Data || !filename) {
      return new NextResponse("Missing file data or filename", { status: 400 });
    }

    // Extract base64 part (remove data:application/pdf;base64, etc.)
    const base64Parts = base64Data.split(",");
    const base64 = base64Parts.length > 1 ? base64Parts[1] : base64Parts[0];
    const buffer = Buffer.from(base64, "base64");

    // Determine correct MIME type natively requested by user
    let contentType = "application/octet-stream";
    if (type === "pdf") {
      contentType = "application/pdf";
    } else if (type === "zip") {
      contentType = "application/zip";
    } else if (type === "excel") {
      contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    // Set proper headers to force native browser download popup with correct icon
    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set("Content-Disposition", `attachment; filename="${filename}"`);
    headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");

    return new NextResponse(buffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Secure Download API Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
