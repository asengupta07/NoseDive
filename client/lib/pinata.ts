import { PinataSDK } from "pinata";

// Initialize Pinata SDK
const pinata = new PinataSDK({
  pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT!,
  pinataGateway: "azure-selective-termite-612.mypinata.cloud",
});

export interface PinataUploadResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
  isDuplicate: boolean;
}

// Type guard to check if response matches our interface
function isPinataUploadResponse(response: any): response is PinataUploadResponse {
  return response && 
         typeof response.IpfsHash === 'string' &&
         typeof response.PinSize === 'number' &&
         typeof response.Timestamp === 'string' &&
         typeof response.isDuplicate === 'boolean';
}

export class PinataService {
  /**
   * Upload a file to IPFS via Pinata
   * @param file - The file to upload
   * @returns Promise with upload response
   */
  static async uploadFile(file: File): Promise<PinataUploadResponse> {
    try {
      if (!process.env.NEXT_PUBLIC_PINATA_JWT) {
        throw new Error("Pinata JWT not configured");
      }

      const upload = await pinata.upload.public.file(file);
      if (isPinataUploadResponse(upload)) {
        return upload;
      }
      throw new Error('Invalid upload response format');
    } catch (error) {
      console.error("Error uploading file to Pinata:", error);
      throw new Error(`Failed to upload file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Upload JSON data to IPFS via Pinata
   * @param data - The JSON data to upload
   * @param name - Name for the metadata
   * @returns Promise with upload response
   */
  static async uploadJSON(data: any, name: string): Promise<PinataUploadResponse> {
    try {
      if (!process.env.NEXT_PUBLIC_PINATA_JWT) {
        throw new Error("Pinata JWT not configured");
      }

      const upload = await pinata.upload.public.json(data);
      if (isPinataUploadResponse(upload)) {
        return upload;
      }
      throw new Error('Invalid upload response format');
    } catch (error) {
      console.error("Error uploading JSON to Pinata:", error);
      throw new Error(`Failed to upload JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the IPFS gateway URL for a hash
   * @param hash - The IPFS hash
   * @returns The gateway URL
   */
  static getGatewayUrl(hash: string): string {
    return `https://azure-selective-termite-612.mypinata.cloud/ipfs/${hash}`;
  }

  /**
   * Check if Pinata is properly configured
   * @returns Boolean indicating if configuration is valid
   */
  static isConfigured(): boolean {
    return !!process.env.NEXT_PUBLIC_PINATA_JWT;
  }
}

export default PinataService;
