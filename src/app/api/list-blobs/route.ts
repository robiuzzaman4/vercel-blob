import { list } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { blobs } = await list({
      limit: 100,
    })

    return NextResponse.json({
      blobs: blobs.map((blob) => ({
        url: blob.url,
        pathname: blob.pathname,
        size: blob.size,
        uploadedAt: blob.uploadedAt,
      })),
    })
  } catch (error) {
    console.error("List blobs error:", error)
    return NextResponse.json({ error: "Failed to list blobs" }, { status: 500 })
  }
}
