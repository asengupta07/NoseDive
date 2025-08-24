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
}
