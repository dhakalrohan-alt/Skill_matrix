import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const fileUrl = req.nextUrl.searchParams.get("url");
  const fileName = req.nextUrl.searchParams.get("name");

  if (!fileUrl) {
    return new NextResponse("Missing file URL", { status: 400 });
  }

  try {
    const cloudinaryResponse = await fetch(fileUrl);

    if (!cloudinaryResponse.ok) {
      return new NextResponse("Failed to fetch file", { status: 500 });
    }

    const buffer = await cloudinaryResponse.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          cloudinaryResponse.headers.get("content-type") ||
          "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fileName || "download"}"`,
      },
    });
  } catch (error) {
    return new NextResponse("Download error", { status: 500 });
  }
}