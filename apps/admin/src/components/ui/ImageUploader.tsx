'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, X, ImageIcon, Loader2, AlertCircle, ImageOff } from 'lucide-react';
import { useToast } from './ToastNotification';
import { normalizeAdminImageSrc } from './AdminCollegeImage';
import { cn } from '@/utils/cn';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/avif',
  'image/gif',
]);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function uploadSingleFileWithProgress(
  file: File,
  bucket: string,
  folder: string,
  onProgress: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', bucket);
    formData.append('folder', folder);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/media/upload', true);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        onProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && json.success && json.data?.public_url) {
          onProgress(100);
          resolve(String(json.data.public_url));
        } else {
          reject(new Error(json.error || `Upload failed (HTTP ${xhr.status})`));
        }
      } catch {
        reject(new Error('Invalid server response during image upload.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image to Supabase Storage.'));
    };

    xhr.send(formData);
  });
}

export function ImageUploader({
  value,
  onChange,
  onUploadMultiple,
  multiple = false,
  bucket = 'website-assets',
  folder = 'general-assets',
  label = 'Upload Image',
  previewVariant = 'square',
}: {
  value?: string | null;
  onChange: (url: string) => void;
  onUploadMultiple?: (urls: string[]) => void;
  multiple?: boolean;
  bucket?: string;
  folder?: string;
  label?: string;
  previewVariant?: 'logo' | 'square' | 'landscape';
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const { toast } = useToast();

  const resolvedSavedUrl = normalizeAdminImageSrc(value);
  const activePreviewUrl = localPreview || resolvedSavedUrl;

  useEffect(() => {
    setImgFailed(false);
  }, [activePreviewUrl]);

  useEffect(() => {
    return () => {
      if (localPreview && localPreview.startsWith('blob:')) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.has(file.type)) {
      return `"${file.name}" has an unsupported format. Allowed: PNG, JPG, WEBP, SVG, AVIF, GIF.`;
    }
    if (file.size <= 0) {
      return `"${file.name}" is empty.`;
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `"${file.name}" exceeds the 10 MB maximum file size.`;
    }
    return null;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files ? Array.from(e.target.files) : [];
    if (fileList.length === 0) return;

    setErrorMsg(null);

    for (const f of fileList) {
      const validationErr = validateFile(f);
      if (validationErr) {
        setErrorMsg(validationErr);
        toast({ title: 'Invalid image file', description: validationErr, variant: 'error' });
        if (inputRef.current) inputRef.current.value = '';
        return;
      }
    }

    // Immediate local object URL preview before network upload completes
    let tempBlobUrl: string | null = null;
    if (!multiple && fileList[0]) {
      tempBlobUrl = URL.createObjectURL(fileList[0]);
      setLocalPreview(tempBlobUrl);
    }

    setUploading(true);
    setProgress(8);

    try {
      if (multiple && onUploadMultiple) {
        const uploadedUrls: string[] = [];
        for (let i = 0; i < fileList.length; i++) {
          const url = await uploadSingleFileWithProgress(fileList[i], bucket, folder, (filePct) => {
            const overall = Math.round(((i + filePct / 100) / fileList.length) * 100);
            setProgress(Math.max(10, overall));
          });
          uploadedUrls.push(url);
        }
        onUploadMultiple(uploadedUrls);
        toast({
          title:
            uploadedUrls.length === 1
              ? 'Campus image uploaded'
              : `${uploadedUrls.length} campus images uploaded`,
          variant: 'success',
        });
      } else {
        const publicUrl = await uploadSingleFileWithProgress(
          fileList[0],
          bucket,
          folder,
          (pct) => setProgress(Math.max(10, pct))
        );
        onChange(publicUrl);
        toast({ title: 'Image uploaded to Supabase Storage', variant: 'success' });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to upload image.';
      setErrorMsg(message);
      toast({ title: 'Upload failed', description: message, variant: 'error' });
    } finally {
      if (tempBlobUrl) {
        URL.revokeObjectURL(tempBlobUrl);
      }
      setLocalPreview(null);
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const isLogoVariant = previewVariant === 'logo' || previewVariant === 'square';

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif,image/gif"
        multiple={multiple}
        onChange={handleFileChange}
        className="hidden"
      />

      {!multiple && activePreviewUrl ? (
        <div className="relative flex flex-wrap items-center gap-3.5 rounded-xl border border-brand-border bg-brand-bg/40 p-3">
          <div
            className={cn(
              'relative overflow-hidden rounded-lg border border-brand-border bg-white flex items-center justify-center shrink-0',
              previewVariant === 'landscape' ? 'h-24 w-40' : 'h-20 w-20'
            )}
          >
            {imgFailed ? (
              <div className="flex flex-col items-center justify-center gap-1 p-2 text-center text-[10px] text-amber-700 bg-amber-50 h-full w-full">
                <ImageOff className="h-4 w-4 text-amber-600" />
                <span>Preview unavailable</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activePreviewUrl}
                alt="Uploaded preview"
                onError={() => setImgFailed(true)}
                className={cn(
                  'h-full w-full',
                  isLogoVariant ? 'object-contain p-1.5' : 'object-cover'
                )}
              />
            )}

            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-navy/65 text-white text-[11px] font-semibold">
                <Loader2 className="h-4 w-4 animate-spin mb-1" />
                <span>{progress}%</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
            <p className="text-[11px] text-brand-secondary truncate" title={value || ''}>
              {uploading
                ? `Uploading to Supabase Storage (${progress}%)...`
                : value?.startsWith('/')
                  ? `Local asset: ${value}`
                  : 'Stored in Supabase Storage'}
            </p>

            {uploading && (
              <div className="h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-brand-border">
                <div
                  className="h-full bg-brand-blue transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <div className="flex items-center gap-3 pt-0.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="text-xs font-semibold text-brand-blue hover:underline disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Replace image'}
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setErrorMsg(null);
                  onChange('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-danger hover:underline disabled:opacity-50"
              >
                <X className="h-3 w-3" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-border bg-brand-bg/40 px-4 py-5 text-xs font-medium text-brand-secondary hover:border-brand-blue hover:text-brand-blue transition-colors disabled:opacity-60"
        >
          {uploading ? (
            <>
              <div className="flex items-center gap-2 text-brand-blue font-semibold">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Uploading to Supabase Storage ({progress}%)...</span>
              </div>
              <div className="mt-1 h-1.5 w-44 overflow-hidden rounded-full bg-brand-border">
                <div
                  className="h-full bg-brand-blue transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              <span>{label}</span>
              <Upload className="h-3.5 w-3.5" />
            </div>
          )}
          <span className="text-[11px] text-brand-secondary/80">
            PNG, JPG, WEBP, SVG or AVIF • Max 10 MB{multiple ? ' • Multiple files supported' : ''}
          </span>
        </button>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
