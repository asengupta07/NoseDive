export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

export interface ChatResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export class ChatService {
  // Attempt to load the agent private key from secure local storage using the user's salt
  static async getLocalPrivateKey(encryptionSalt?: string | null): Promise<string | null> {
    if (!encryptionSalt) return null;
    try {
      const { loadAgentPrivateKeyLocally } = await import('./secure-storage');
      return await loadAgentPrivateKeyLocally(encryptionSalt);
    } catch (e) {
      console.error('Failed to load local private key:', e);
      return null;
    }
  }

  private static async makeRequest(endpoint: string, data: any): Promise<Response> {
    return fetch(`/api/agent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-action': 'chat',
      },
      body: JSON.stringify(data),
    });
  }

  static async sendMessage(
    messages: ChatMessage[],
    privateKey: string
  ): Promise<ReadableStream<Uint8Array> | null> {
    try {
      const response = await this.makeRequest('/api/agent', {
        messages: messages.map(msg => ({
          content: msg.content,
          role: msg.role,
        })),
        privateKey,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send message');
      }

      return response.body;
    } catch (error) {
      console.error('Chat service error:', error);
      throw error;
    }
  }

  static async sendMessageUsingLocalKey(
    messages: ChatMessage[],
    encryptionSalt?: string | null
  ): Promise<ReadableStream<Uint8Array> | null> {
    const privateKey = await this.getLocalPrivateKey(encryptionSalt);
    if (!privateKey) throw new Error('Agent key missing. Please finish onboarding or re-import your key.');
    return this.sendMessage(messages, privateKey);
  }

  static async initializeAgent(privateKey: string): Promise<ChatResponse> {
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ privateKey }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to initialize agent');
      }

      return { success: true, message: 'Agent initialized successfully' };
    } catch (error) {
      console.error('Agent initialization error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  static async initializeAgentFromLocalSalt(encryptionSalt?: string | null): Promise<ChatResponse> {
    const privateKey = await this.getLocalPrivateKey(encryptionSalt);
    if (!privateKey) return { success: false, error: 'Agent key missing' };
    return this.initializeAgent(privateKey);
  }

  static parseStreamChunk(chunk: string): any {
    try {
      const parsed = JSON.parse(chunk);
      console.log('Parsed chunk:', parsed); // Debug log
      return parsed;
    } catch (error) {
      console.error('Failed to parse stream chunk:', error, 'Raw chunk:', chunk);
      return null;
    }
  }

  // Expose env to client for Google API key. In Next 15, use process.env.NEXT_PUBLIC_*
  static getGoogleApiKey(): string | undefined {
    // Prefer NEXT_PUBLIC_GEMINI_API_KEY for client-side safety
    return (process.env.NEXT_PUBLIC_GEMINI_API_KEY as string | undefined) || (process.env.GEMINI_API_KEY as string | undefined);
  }

  // Map of voices users might pick later; default to Orus
  static defaultVoice(): string { return "Orus"; }
}
