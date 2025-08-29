export interface S3UploadResponse {
  success: boolean;
  presignedUrl?: string;
  fileKey?: string;
  fileUrl?: string;
  error?: string;
}

export async function uploadToS3(
  file: File,
  onProgress?: (progress: number) => void
): Promise<S3UploadResponse> {
  try {
    // Get presigned URL from our API
    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      }),
    });

    const data = await response.json();
    
    if (!data.success) {
      return { success: false, error: data.error };
    }

    // Upload file directly to S3 using presigned URL
    const uploadResponse = await fetch(data.presignedUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!uploadResponse.ok) {
      return { success: false, error: 'Failed to upload file to S3' };
    }

    return {
      success: true,
      fileUrl: data.fileUrl,
      fileKey: data.fileKey,
    };
  } catch (error) {
    console.error('S3 upload error:', error);
    return { success: false, error: 'Upload failed' };
  }
}
