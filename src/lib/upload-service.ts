import { createClient } from '@/lib/supabase';
import { generateImageFilename } from './image-utils';

export interface UploadOptions {
  bucket: string;
  folder?: string;
  filename?: string;
  upsert?: boolean;
}

export interface UploadResult {
  url: string;
  path: string;
  fullPath: string;
}

export class UploadService {
  private supabase = createClient();

  /**
   * Upload a file to Supabase Storage
   */
  async uploadFile(
    file: File,
    options: UploadOptions
  ): Promise<UploadResult> {
    const { bucket, folder = '', filename, upsert = false } = options;

    // Generate filename if not provided
    const finalFilename = filename || generateImageFilename(file.name);
    const path = folder ? `${folder}/${finalFilename}` : finalFilename;

    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert,
        });

      if (error) {
        throw new Error(`Upload failed: ${error.message}`);
      }

      // Get public URL
      const { data: urlData } = this.supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      return {
        url: urlData.publicUrl,
        path: data.path,
        fullPath: `${bucket}/${data.path}`,
      };
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  /**
   * Delete a file from Supabase Storage
   */
  async deleteFile(bucket: string, path: string): Promise<void> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) {
        throw new Error(`Delete failed: ${error.message}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  }

  /**
   * Upload an avatar image
   */
  async uploadAvatar(
    file: File,
    entityType: 'users' | 'teams' | 'players',
    entityId: string
  ): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'avatars',
      folder: `${entityType}/${entityId}`,
      upsert: true,
    });
  }

  /**
   * Upload a logo image
   */
  async uploadLogo(
    file: File,
    entityType: 'organizations' | 'leagues' | 'teams',
    entityId: string
  ): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'logos',
      folder: `${entityType}/${entityId}`,
      upsert: true,
    });
  }

  /**
   * Upload a banner image
   */
  async uploadBanner(
    file: File,
    entityType: 'organizations' | 'leagues',
    entityId: string
  ): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'banners',
      folder: `${entityType}/${entityId}`,
      upsert: true,
    });
  }

  /**
   * Delete an avatar
   */
  async deleteAvatar(
    entityType: 'users' | 'teams' | 'players',
    entityId: string,
    filename: string
  ): Promise<void> {
    const path = `${entityType}/${entityId}/${filename}`;
    return this.deleteFile('avatars', path);
  }

  /**
   * Delete a logo
   */
  async deleteLogo(
    entityType: 'organizations' | 'leagues' | 'teams',
    entityId: string,
    filename: string
  ): Promise<void> {
    const path = `${entityType}/${entityId}/${filename}`;
    return this.deleteFile('logos', path);
  }

  /**
   * Delete a banner
   */
  async deleteBanner(
    entityType: 'organizations' | 'leagues',
    entityId: string,
    filename: string
  ): Promise<void> {
    const path = `${entityType}/${entityId}/${filename}`;
    return this.deleteFile('banners', path);
  }

  /**
   * Get file info from URL
   */
  parseFileUrl(url: string): { bucket: string; path: string } | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      
      // Expected format: /storage/v1/object/public/{bucket}/{path}
      if (pathParts.length >= 6 && pathParts[1] === 'storage' && pathParts[4] === 'public') {
        const bucket = pathParts[5];
        const path = pathParts.slice(6).join('/');
        return { bucket, path };
      }
      
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Delete file by URL
   */
  async deleteFileByUrl(url: string): Promise<void> {
    const fileInfo = this.parseFileUrl(url);
    if (!fileInfo) {
      throw new Error('Invalid file URL format');
    }
    
    return this.deleteFile(fileInfo.bucket, fileInfo.path);
  }
}

// Export singleton instance
export const uploadService = new UploadService();