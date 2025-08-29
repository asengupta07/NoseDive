/**
 * Generates an NFT image with username on a red rectangular background
 * @param username - The username to display on the image
 * @returns Promise<File> - The generated image as a File object
 */
export async function generateNFTImage(username: string): Promise<File> {
  return new Promise((resolve, reject) => {
    try {
      // Create canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Set canvas dimensions (standard NFT size)
      const width = 400;
      const height = 400;
      canvas.width = width;
      canvas.height = height;

      // Create gradient background (red theme)
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#dc2626'); // Red-600
      gradient.addColorStop(0.5, '#b91c1c'); // Red-700
      gradient.addColorStop(1, '#991b1b'); // Red-800

      // Fill background
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Add some geometric patterns for visual interest
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      
      // Top-left corner pattern
      ctx.beginPath();
      ctx.arc(50, 50, 30, 0, Math.PI * 2);
      ctx.fill();
      
      // Bottom-right corner pattern
      ctx.beginPath();
      ctx.arc(width - 50, height - 50, 40, 0, Math.PI * 2);
      ctx.fill();
      
      // Center accent
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 60, 0, Math.PI * 2);
      ctx.fill();

      // Add username text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Main username text
      ctx.font = 'bold 48px Arial, sans-serif';
      ctx.fillText(username, width / 2, height / 2);
      
      // Add subtitle
      ctx.font = '24px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('.nd.avax', width / 2, height / 2 + 40);
      
      // Add decorative elements
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      
      // Top border
      ctx.beginPath();
      ctx.moveTo(20, 20);
      ctx.lineTo(width - 20, 20);
      ctx.stroke();
      
      // Bottom border
      ctx.beginPath();
      ctx.moveTo(20, height - 20);
      ctx.lineTo(width - 20, height - 20);
      ctx.stroke();

      // Convert canvas to blob and then to File
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], `${username}-nft.png`, { type: 'image/png' });
          resolve(file);
        } else {
          reject(new Error('Failed to generate image blob'));
        }
      }, 'image/png', 0.95);
      
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generates a preview URL for the NFT image
 * @param username - The username to display
 * @returns Promise<string> - Data URL of the generated image
 */
export async function generateNFTPreviewURL(username: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      const width = 200; // Smaller preview size
      const height = 200;
      canvas.width = width;
      canvas.height = height;

      // Create gradient background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#dc2626');
      gradient.addColorStop(0.5, '#b91c1c');
      gradient.addColorStop(1, '#991b1b');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Add username text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText(username, width / 2, height / 2);
      
      ctx.font = '12px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillText('.nd.avax', width / 2, height / 2 + 20);

      resolve(canvas.toDataURL('image/png', 0.95));
      
    } catch (error) {
      reject(error);
    }
  });
}
