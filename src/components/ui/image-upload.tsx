"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  compressImage,
  validateImageFile,
  createImagePreview,
  cleanupImagePreview,
  formatFileSize,
  type ImageCompressionOptions,
  type CompressedImageResult
} from "@/lib/image-utils";
import { cn } from "@/lib/utils";

export interface ImageUploadProps {
  value?: string;
  onChange: (url: string | null) => void;
  onUpload?: (file: File) => Promise<string>;
  disabled?: boolean;
  className?: string;
  variant?: "avatar" | "logo" | "banner";
  compressionOptions?: ImageCompressionOptions;
  maxFileSize?: number; // in MB
  acceptedFormats?: string[];
  placeholder?: string;
  showPreview?: boolean;
  showCompressionInfo?: boolean;
}

const defaultCompressionOptions: Record<string, ImageCompressionOptions> = {
  avatar: {
    maxWidth: 200,
    maxHeight: 200,
    quality: 0.8,
    format: "jpeg",
    maxSizeKB: 100
  },
  logo: {
    maxWidth: 400,
    maxHeight: 400,
    quality: 0.85,
    format: "png",
    maxSizeKB: 200
  },
  banner: {
    maxWidth: 1200,
    maxHeight: 400,
    quality: 0.8,
    format: "jpeg",
    maxSizeKB: 500
  }
};

export function ImageUpload({
  value,
  onChange,
  onUpload,
  disabled = false,
  className,
  variant = "avatar",
  compressionOptions,
  maxFileSize = 10,
  acceptedFormats = ["image/jpeg", "image/png", "image/webp", "image/gif"],
  placeholder,
  showPreview = true,
  showCompressionInfo = true
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [compressionResult, setCompressionResult] = useState<CompressedImageResult | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const finalCompressionOptions = compressionOptions || defaultCompressionOptions[variant];

  const handleFileSelect = useCallback(async (file: File) => {
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    if (file.size > maxFileSize * 1024 * 1024) {
      toast.error(`File size must be less than ${maxFileSize}MB`);
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(20);

      // Create preview
      const preview = createImagePreview(file);
      setPreviewUrl(preview);
      setUploadProgress(40);

      // Compress image
      const compressed = await compressImage(file, finalCompressionOptions);
      setCompressionResult(compressed);
      setUploadProgress(60);

      // Upload file
      if (onUpload) {
        const url = await onUpload(compressed.file);
        onChange(url);
        setUploadProgress(100);
        toast.success(
          `Image uploaded successfully! Compressed by ${compressed.compressionRatio.toFixed(1)}%`
        );
      } else {
        // If no upload function provided, just use the preview URL
        onChange(preview);
        setUploadProgress(100);
        toast.success("Image selected successfully!");
      }

      setIsDialogOpen(false);
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload image. Please try again.");
      if (previewUrl) {
        cleanupImagePreview(previewUrl);
        setPreviewUrl(null);
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [finalCompressionOptions, maxFileSize, onChange, onUpload, previewUrl]);

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    onChange(null);
    if (previewUrl) {
      cleanupImagePreview(previewUrl);
      setPreviewUrl(null);
    }
    setCompressionResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const renderPreview = () => {
    const imageUrl = value || previewUrl;
    
    if (variant === "avatar") {
      return (
        <Avatar className="h-20 w-20">
          <AvatarImage src={imageUrl || undefined} />
          <AvatarFallback>
            <ImageIcon className="h-8 w-8" />
          </AvatarFallback>
        </Avatar>
      );
    }

    if (variant === "logo") {
      return (
        <div className="h-24 w-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Logo preview"
              className="h-full w-full object-contain"
            />
          ) : (
            <ImageIcon className="h-8 w-8 text-gray-400" />
          )}
        </div>
      );
    }

    if (variant === "banner") {
      return (
        <div className="h-32 w-full rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Banner preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-8 w-8 text-gray-400" />
          )}
        </div>
      );
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-4">
        {showPreview && renderPreview()}
        
        <div className="flex flex-col gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                disabled={disabled || isUploading}
                className="flex items-center gap-2"
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {value ? "Change" : "Upload"} {variant}
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload {variant}</DialogTitle>
                <DialogDescription>
                  {placeholder || `Select an image file for your ${variant}. The image will be automatically compressed for optimal performance.`}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-1">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    {acceptedFormats.map(format => format.split('/')[1].toUpperCase()).join(', ')} up to {maxFileSize}MB
                  </p>
                </div>
                
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept={acceptedFormats.join(',')}
                  onChange={handleFileInputChange}
                  className="hidden"
                  disabled={disabled || isUploading}
                />
                
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}
                
                {compressionResult && showCompressionInfo && (
                  <div className="bg-green-50 p-3 rounded-lg space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Compression Results</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        -{compressionResult.compressionRatio.toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                      <div>
                        <span className="font-medium">Original:</span>
                        <br />
                        {formatFileSize(compressionResult.originalSize)}
                      </div>
                      <div>
                        <span className="font-medium">Compressed:</span>
                        <br />
                        {formatFileSize(compressionResult.compressedSize)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
          
          {value && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
              disabled={disabled}
              className="flex items-center gap-2 text-red-600 hover:text-red-700"
            >
              <X className="h-3 w-3" />
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}