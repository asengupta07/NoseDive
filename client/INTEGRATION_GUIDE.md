# NoseDive AI Integration Guide

## Overview

This document outlines the integration between the NoseDive frontend onboarding flow and the AI backend system. The integration provides a seamless user experience where users can complete onboarding and then interact with an AI agent that has access to their wallet and blockchain capabilities.

## Architecture

### Components

1. **User Context (`lib/user-context.ts`)**
   - Manages user state across the application
   - Handles wallet creation and user profile persistence
   - Provides user data to all components

2. **Chat Service (`lib/chat-service.ts`)**
   - Handles communication with the AI backend
   - Manages streaming responses from the agent
   - Provides error handling and response parsing

3. **Onboarding Flow (`app/onboarding/page.tsx`)**
   - 7-step onboarding process
   - Integrates with user context for data persistence
   - Initializes AI agent upon completion

4. **Chat Interface (`app/chat/page.tsx`)**
   - Real-time chat with AI agent
   - Streaming response display
   - User authentication and session management

## User Flow

### 1. Landing Page
- Users land on the main page
- If not onboarded, redirected to `/onboarding`
- If onboarded, redirected to `/feed`

### 2. Onboarding Process
1. **Step 1**: Choose handle (@username)
2. **Step 2**: Set password
3. **Step 3**: Write bio
4. **Step 4**: Upload profile picture
5. **Step 5**: Wallet setup (create or import)
6. **Step 6**: Select interests
7. **Step 7**: Choose suggested follows

### 3. AI Agent Initialization
- Upon onboarding completion, the system:
  - Creates a new wallet (if not provided)
  - Saves user profile to localStorage
  - Initializes the AI agent with the user's private key
  - Redirects to the feed

### 4. Chat Integration
- Users can access AI chat from the feed page
- Chat interface connects to the backend agent
- Real-time streaming responses
- Context-aware conversations

## Technical Implementation

### User Context

```typescript
interface UserProfile {
  handle: string;
  bio: string;
  profilePic: File | null;
  interests: string[];
  suggestedFollows: string[];
  walletAddress: string;
  privateKey: string;
  isOnboarded: boolean;
}
```

### Chat Service

```typescript
class ChatService {
  static async sendMessage(messages: ChatMessage[], privateKey: string): Promise<ReadableStream>
  static async initializeAgent(privateKey: string): Promise<ChatResponse>
  static parseStreamChunk(chunk: string): any
}
```

### API Integration

The frontend communicates with the backend through:

1. **Agent Initialization**: `POST /api/agent` (without `x-action` header)
2. **Chat Messages**: `POST /api/agent` (with `x-action: chat` header)

## Security Considerations

1. **Private Key Management**: Private keys are stored in localStorage (for demo purposes)
2. **Server-side Processing**: All blockchain operations happen server-side
3. **Session Management**: User sessions are managed through the UserContext

## Features

### Onboarding Features
- ✅ Multi-step form with validation
- ✅ Wallet creation/import
- ✅ Profile customization
- ✅ Interest selection
- ✅ Suggested follows

### Chat Features
- ✅ Real-time streaming responses
- ✅ Context-aware conversations
- ✅ Error handling
- ✅ Loading states
- ✅ Message history

### AI Capabilities
- ✅ Blockchain operations (BSC)
- ✅ Token transfers
- ✅ Balance checking
- ✅ Smart contract interactions
- ✅ Gasless transactions

## Usage Examples

### Starting a Chat Session

```typescript
// User sends a message
const response = await ChatService.sendMessage(messages, user.privateKey);

// Stream the response
const reader = response.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  // Process streaming response
}
```

### Checking Wallet Balance

User can ask: "What's my USDC balance?" and the AI will:
1. Use the user's private key to access their wallet
2. Check the USDC balance on BSC
3. Return the result in a conversational format

### Making Transactions

User can ask: "Send 10 USDC to 0x123..." and the AI will:
1. Validate the transaction parameters
2. Execute the gasless transaction
3. Provide transaction hash and status

## Environment Variables

Required environment variables for the backend:

```env
NEXT_PUBLIC_OPENROUTER_API_KEY=your_openrouter_key
NEXT_PUBLIC_RPC_URL=your_bsc_rpc_url
NEXT_PUBLIC_API_KEY=your_0xgasless_api_key
NEXT_PUBLIC_CHAIN_ID=56
```

## Future Enhancements

1. **Voice Integration**: Add voice-to-text and text-to-speech capabilities
2. **Enhanced Security**: Implement proper key management and encryption
3. **Multi-chain Support**: Extend beyond BSC to other networks
4. **Advanced Analytics**: Track user interactions and AI performance
5. **Custom AI Models**: Train specialized models for specific use cases

## Troubleshooting

### Common Issues

1. **Agent Initialization Fails**
   - Check environment variables
   - Verify RPC endpoint connectivity
   - Ensure API keys are valid

2. **Chat Not Responding**
   - Verify user is onboarded
   - Check private key is available
   - Review network connectivity

3. **Streaming Issues**
   - Check browser compatibility
   - Verify response parsing
   - Review error handling

### Debug Mode

Enable debug logging by adding console.log statements in:
- `lib/chat-service.ts`
- `lib/agent.ts`
- `app/api/agent/route.ts`

## Conclusion

The NoseDive AI integration provides a comprehensive solution for combining social features with AI-powered blockchain interactions. The modular architecture allows for easy extension and maintenance, while the user-friendly interface ensures a smooth onboarding and chat experience.
