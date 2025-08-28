"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useUser } from "@/lib/user-context";
import { ChatService } from "@/lib/chat-service";

export default function TestIntegration() {
  const { user } = useUser();
  const [testResult, setTestResult] = useState<string>("");
  const [isTesting, setIsTesting] = useState(false);

  const testAgentInitialization = async () => {
    if (!user?.encryptionSalt) {
      setTestResult("❌ No agent key found. Complete onboarding.");
      return;
    }

    setIsTesting(true);
    setTestResult("🔄 Testing agent initialization...");

    try {
      const result = await ChatService.initializeAgentFromLocalSalt(user.encryptionSalt);
      if (result.success) {
        setTestResult("✅ Agent initialized successfully!");
      } else {
        setTestResult(`❌ Agent initialization failed: ${result.error}`);
      }
    } catch (error) {
      setTestResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTesting(false);
    }
  };

  const testChatMessage = async () => {
    if (!user?.encryptionSalt) {
      setTestResult("❌ No agent key found. Complete onboarding.");
      return;
    }

    setIsTesting(true);
    setTestResult("🔄 Testing chat message...");

    try {
      const testMessage = {
        id: "test-1",
        content: "Hello, can you check my USDC balance?",
        role: 'user' as const,
        timestamp: new Date()
      };

      const stream = await ChatService.sendMessageUsingLocalKey([testMessage], user.encryptionSalt);
      
      if (stream) {
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let response = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(line => line.trim());
          
          for (const line of lines) {
            const parsed = ChatService.parseStreamChunk(line);
            if (parsed && parsed.agent?.messages) {
              const lastMessage = parsed.agent.messages[parsed.agent.messages.length - 1];
              if (lastMessage?.kwargs?.content) {
                response += lastMessage.kwargs.content;
              }
            }
          }
        }

        if (response) {
          setTestResult(`✅ Chat test successful! Response: ${response.substring(0, 100)}...`);
        } else {
          setTestResult("⚠️ Chat test completed but no response received");
        }
      } else {
        setTestResult("❌ No stream received from chat service");
      }
    } catch (error) {
      setTestResult(`❌ Chat test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTesting(false);
    }
  };

  if (!user) {
    return (
      <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
        <CardContent className="p-6">
          <p className="text-white/70">Please complete onboarding to test the AI integration.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
      <CardHeader>
        <h3 className="text-white font-medium">AI Integration Test</h3>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-white/70 text-sm">User: @{user.handle}</p>
          <p className="text-white/70 text-sm">Wallet: {user.walletAddress ? `${user.walletAddress.substring(0, 6)}...${user.walletAddress.substring(-4)}` : 'Not set'}</p>
          <p className="text-white/70 text-sm">Agent Key: {user.encryptionSalt ? 'Configured' : 'Missing'}</p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={testAgentInitialization}
            disabled={isTesting}
            className="bg-gradient-to-r from-purple-400 to-pink-400 text-white"
          >
            Test Agent Init
          </Button>
          <Button
            onClick={testChatMessage}
            disabled={isTesting}
            className="bg-gradient-to-r from-blue-400 to-cyan-400 text-white"
          >
            Test Chat
          </Button>
        </div>

        {testResult && (
          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <p className="text-white/90 text-sm whitespace-pre-wrap">{testResult}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
