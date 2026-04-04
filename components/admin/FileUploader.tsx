"use client";

import { useState, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import toast, { Toaster } from "react-hot-toast";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface FileUploaderProps {
  bucket: "course-thumbnails" | "lesson-videos" | "lesson-attachments" | "quiz-attachments";
  filePath?: string;
  onUploadComplete: (url: string, fileName: string, fileSize: string) => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
}

export default function FileUploader({
  bucket,
  filePath,
  onUploadComplete,
  accept,
  maxSizeMB = 100,
  label = "Upload file",
}: FileUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<{ name: string; size: string } | null>(
    filePath
      ? {
          name: filePath.split("/").pop() || "File",
          size: "Unknown",
        }
      : null
  );

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + " GB";
  };

  const handleUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Validate file size
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        toast.error(`File must be less than ${maxSizeMB}MB`);
        return;
      }

      setUploading(true);
      setProgress(0);

      try {
        const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        
        // Upload file to Supabase Storage
        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) throw error;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from(bucket)
          .getPublicUrl(fileName);

        if (urlData.publicUrl) {
          setCurrentFile({
            name: file.name,
            size: formatFileSize(file.size),
          });
          onUploadComplete(urlData.publicUrl, file.name, formatFileSize(file.size));
          toast.success("File uploaded successfully!");
        }
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Failed to upload file");
      } finally {
        setUploading(false);
        setProgress(0);
      }
    },
    [bucket, maxSizeMB, onUploadComplete]
  );

  const handleRemove = useCallback(async () => {
    if (!currentFile) return;

    try {
      const fileName = filePath?.split("/").pop();
      if (fileName) {
        await supabase.storage.from(bucket).remove([fileName]);
      }
      setCurrentFile(null);
      onUploadComplete("", "", "");
      toast.success("File removed");
    } catch (error) {
      console.error("Error removing file:", error);
      toast.error("Failed to remove file");
    }
  }, [bucket, filePath, currentFile, onUploadComplete]);

  return (
    <div className="space-y-2">
      <Toaster position="top-right" />
      
      {currentFile ? (
        <div className="flex items-center justify-between p-3 bg-[#1e293b] rounded-lg">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 text-[#00d4aa]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <p className="text-white font-medium text-sm truncate max-w-[200px]">{currentFile.name}</p>
              <p className="text-gray-500 text-xs">{currentFile.size}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            aria-label="Remove file"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#1e293b] rounded-lg cursor-pointer hover:border-[#00d4aa] hover:bg-[#1e293b]/30 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {uploading ? (
              <>
                <div className="w-8 h-8 border-2 border-[#00d4aa] border-t-transparent rounded-full animate-spin mb-2" />
                <p className="text-sm text-gray-400">Uploading...</p>
                {progress > 0 && <p className="text-xs text-gray-500 mt-1">{progress}%</p>}
              </>
            ) : (
              <>
                <svg className="w-8 h-8 mb-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-1 text-sm text-gray-400">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  {accept ? accept.replace(/\*/g, "").replace(/,/g, ", ") : "Any file"} up to {maxSizeMB}MB
                </p>
              </>
            )}
          </div>
          <input
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      )}
    </div>
  );
}
