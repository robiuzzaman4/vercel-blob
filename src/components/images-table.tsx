"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface BlobItem {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
}

interface ImagesTableProps {
  refreshTrigger?: number;
}

export default function ImagesTable({ refreshTrigger }: ImagesTableProps) {
  const [images, setImages] = useState<BlobItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/list-blobs");
      if (!response.ok) {
        throw new Error("Failed to fetch images");
      }
      const data = await response.json();
      setImages(data.blobs);
    } catch (error) {
      console.error("[v0] Fetch images error:", error);
      toast("Failed to load images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, [refreshTrigger]);

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast("URL copied to clipboard");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  if (loading && images.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <Card className="p-6 text-center border border-dashed">
        <p className="text-muted-foreground">No images uploaded yet</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left font-semibold text-foreground py-3 px-4">
                File Name
              </th>
              <th className="text-left font-semibold text-foreground py-3 px-4">
                Size
              </th>
              <th className="text-left font-semibold text-foreground py-3 px-4">
                Uploaded At
              </th>
              <th className="text-left font-semibold text-foreground py-3 px-4">
                URL
              </th>
              <th className="text-center font-semibold text-foreground py-3 px-4">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {images.map((image) => (
              <tr
                key={image.pathname}
                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="py-3 px-4 text-foreground font-medium truncate max-w-xs">
                  {image.pathname.split("/").pop()}
                </td>
                <td className="py-3 px-4 text-muted-foreground">
                  {formatSize(image.size)}
                </td>
                <td className="py-3 px-4 text-muted-foreground text-xs">
                  {formatDate(image.uploadedAt)}
                </td>
                <td className="py-3 px-4">
                  <a
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline truncate max-w-sm inline-block"
                  >
                    View
                  </a>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyUrl(image.url)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      asChild
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <a
                        href={image.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
