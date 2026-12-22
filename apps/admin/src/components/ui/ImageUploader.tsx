'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, ImageIcon, Loader2 } from 'lucide-react';
import { useToast } from './ToastNotification';

export function ImageUploader({
  value,
  onChange,
  bucket = 'website-assets',
  folder = 'general-assets',
  label = 'Upload Image',
  previewVariant = 'square',
}: {
  value?: string | null;
  onChange: (url: string) => void;
  bucket?: string;
  folder?: string;
  label?: string;
  previewVariant?: 'square' | 'landscape';
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Please select an image file (PNG, JPG, WEBP, SVG).',
        variant: 'error',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum allowed image size is 5 MB.',
        variant: 'error',
      });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', bucket);
      formData.append('folder', folder);

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Upload failed');
      }
      onChange(json.data.public_url);
      toast({ title: 'Image uploaded', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload image',
        variant: 'error',
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {value ? (
        <div className="relative inline-flex items-center gap-3 rounded-xl border border-brand-border bg-brand-bg/40 p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Uploaded preview"
            className={
              previewVariant === 'landscape'
                ? 'h-20 w-36 rounded-lg object-cover border border-brand-border bg-white'
                : 'h-16 w-16 rounded-lg object-cover border border-brand-border bg-white'
            }
          />
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="text-xs font-medium text-brand-blue hover:underline text-left"
            >
              {uploading ? 'Uploading...' : 'Replace image'}
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-xs text-brand-danger hover:underline"
            >
              <X className="h-3 w-3" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-border bg-brand-bg/40 px-4 py-5 text-xs font-medium text-brand-secondary hover:border-brand-blue hover:text-brand-blue transition-colors"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading to Supabase Storage...
            </>
          ) : (
            <>
              <ImageIcon className="h-4 w-4" />
              <span>{label}</span>
              <Upload className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
