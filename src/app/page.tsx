"use client"

import { useState } from "react"
import ImageUploader from "@/components/image-uploader"
import ImagesTable from "@/components/images-table"

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-xl font-medium text-foreground">Image Uploader</h1>
          <p className="text-muted-foreground text-sm">Upload images to Vercel Blob and manage them in a table</p>
        </div>

        <ImageUploader onUploadSuccess={handleUploadSuccess} />

        <div className="space-y-4">
          <h2 className="text-xl font-medium text-foreground">Uploaded Images</h2>
          <ImagesTable refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </main>
  )
}
