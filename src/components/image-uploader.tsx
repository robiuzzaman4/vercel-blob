"use client";

import type React from "react";

import { useState, useRef } from "react";
import { Upload, X, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface ImageUploaderProps {
  onUploadSuccess?: () => void;
}

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "success" | "error";
  error?: string;
  url?: string;
}

export default function ImageUploader({ onUploadSuccess }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadToBlob = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || "Upload failed");
      }

      const uploadData = await uploadResponse.json();
      return uploadData.url;
    } catch (error) {
      console.error("[v0] Upload error:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to upload file"
      );
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files || []);
    if (files.length > 0) {
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        toast("Please select a valid image file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast("File size must be less than 10MB");
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast("Please select an image file first");
      return;
    }

    setUploading(true);
    const uploadingFile: UploadingFile = {
      id: Date.now().toString(),
      file: selectedFile,
      progress: 0,
      status: "uploading",
    };

    setUploadingFiles([uploadingFile]);

    try {
      const url = await uploadToBlob(selectedFile);

      setUploadingFiles([
        {
          ...uploadingFile,
          progress: 100,
          status: "success",
          url,
        },
      ]);

      toast("Upload successful");

      setSelectedFile(null);
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      onUploadSuccess?.();
    } catch (error) {
      setUploadingFiles([
        {
          ...uploadingFile,
          status: "error",
          error: error instanceof Error ? error.message : "Upload failed",
        },
      ]);
    }

    setUploading(false);
  };

  const handleClearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border border-dashed border-border hover:border-primary/50 transition-colors">
        <div className="p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-6">
          {!preview && (
            <div className="p-3 bg-primary/10 rounded-full">
              <Upload className="w-6 h-6 text-primary" />
            </div>
          )}

          {preview ? (
            <div className="relative w-full max-w-md mx-auto bg-muted overflow-hidden">
              <img
                src={preview || "/placeholder.svg"}
                alt="Preview"
                className="w-fit h-auto mx-auto object-cover max-h-40"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-foreground">
                Upload an Image
              </h3>
              <p className="text-sm text-muted-foreground">
                Select an image file to upload to Vercel Blob
              </p>
            </div>
          )}

          <div className="flex flex-col items-center gap-4 w-full max-w-md">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />

            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              variant="outline"
              className="w-full truncate"
            >
              {selectedFile ? `${selectedFile.name}` : "Choose Image"}
              {selectedFile
                ? ` (${(selectedFile.size / 1024).toFixed(2)} KB)`
                : ""}
            </Button>

            {selectedFile && (
              <div className="w-full space-y-3">
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload Image"
                  )}
                </Button>
                <Button
                  onClick={handleClearSelection}
                  disabled={uploading}
                  variant="outline"
                  className="w-full bg-transparent"
                >
                  Clear Selection
                </Button>
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            PNG, JPG, WebP, GIF up to 10MB
          </p>
        </div>
      </Card>

      {uploadingFiles.length > 0 && (
        <div className="space-y-4">
          {uploadingFiles.map((file) => (
            <Card key={file.id} className="p-4 border border-dashed hover:border-primary/50 transition-colors">
              <div className="flex items-start gap-3">
                {file.status === "uploading" && (
                  <Loader2 className="w-5 h-5 text-primary animate-spin mt-1 shrink-0" />
                )}
                {file.status === "success" && (
                  <CheckCircle className="w-5 h-5 text-green-500 mt-1 shrink-0" />
                )}
                {file.status === "error" && (
                  <X className="w-5 h-5 text-destructive mt-1 shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.file.name}
                  </p>
                  {file.status === "uploading" && (
                    <div className="mt-2 bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                  {file.status === "error" && (
                    <p className="text-xs text-destructive mt-1">
                      {file.error}
                    </p>
                  )}
                  {file.status === "success" && file.url && (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline mt-1 block truncate"
                    >
                      {file.url}
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
