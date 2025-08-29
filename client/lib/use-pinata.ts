import { useState, useCallback } from 'react';
import PinataService, { PinataUploadResponse } from './pinata';

export interface UsePinataReturn {
  uploadFile: (file: File) => Promise<PinataUploadResponse | null>;
  uploadJSON: (data: any, name: string) => Promise<PinataUploadResponse | null>;
  isUploading: boolean;
  error: string | null;
  clearError: () => void;
  isConfigured: boolean;
}

export function usePinata(): UsePinataReturn {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const uploadFile = useCallback(async (file: File): Promise<PinataUploadResponse | null> => {
    if (!PinataService.isConfigured()) {
      setError("Pinata is not configured. Please check your environment variables.");
      return null;
    }

    setIsUploading(true);
    setError(null);

    try {
      const result = await PinataService.uploadFile(file);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
      setError(errorMessage);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const uploadJSON = useCallback(async (data: any, name: string): Promise<PinataUploadResponse | null> => {
    if (!PinataService.isConfigured()) {
      setError("Pinata is not configured. Please check your environment variables.");
      return null;
    }

    setIsUploading(true);
    setError(null);

    try {
      const result = await PinataService.uploadJSON(data, name);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload JSON';
      setError(errorMessage);
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return {
    uploadFile,
    uploadJSON,
    isUploading,
    error,
    clearError,
    isConfigured: PinataService.isConfigured(),
  };
}
