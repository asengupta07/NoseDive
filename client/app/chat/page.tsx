"use client"

import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useUser } from "@/lib/user-context"
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Settings,
  Bot,
  User,
  Sparkles,
  MessageSquare,
  ArrowLeft,
  RotateCcw,
  Copy,
  Check,
  Paperclip,
  Search,
  Plus,
  Zap,
  Gift,
  HelpCircle,
  ChevronUp,
  ChevronDown
} from "lucide-react"
import DarkVeil from "@/components/DarkVeil/DarkVeil"
import Orb from "@/components/Orb/Orb"
import { useLiveAPI } from "@/lib/use-live-api"
import { AudioRecorder } from "@/lib/audio-recorder"
import { ChatService } from "@/lib/chat-service"
import { LiveConfig } from "@/lib/multimodal-live-types"

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  tools?: Array<{
    name: string;
    status: string;
    result?: string;
  }>;
}

export default function AIChatPage() {
  const router = useRouter();
  const { user, isInitialized } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentAIResponse, setCurrentAIResponse] = useState("")
  const [currentTools, setCurrentTools] = useState<Array<{name: string, status: string, result?: string}>>([])
  const [showTools, setShowTools] = useState(false)
  const [audioRecorder] = useState(() => new AudioRecorder())
  const [inVolume, setInVolume] = useState(0)
  const [isAISpeaking, setIsAISpeaking] = useState(false)
  const [audioError, setAudioError] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const lastAudioUpdateRef = useRef<number>(0)

  // Get Gemini API key
  const apiKey = useMemo(() => {
    if (typeof window !== 'undefined') {
      return process.env.NEXT_PUBLIC_GEMINI_API_KEY || ChatService.getGoogleApiKey()
    }
    return null
  }, [])

  // Live API configuration
  // const liveConfig: LiveConfig = useMemo(() => ({
  //   model: "models/gemini-2.0-flash-exp",
  //   systemInstruction: {
  //     parts: [{ text: "You are a helpful AI assistant. Respond naturally and conversationally." }]
  //   },
  //   generationConfig: {
  //     responseModalities: "text" as const,
  //     speechConfig: {
  //       voiceConfig: {
  //         prebuiltVoiceConfig: {
  //           voiceName: "Puck"
  //         }
  //       }
  //     }
  //   }
  // }), [])

  // Initialize Live API
  const {
    client,
    setConfig,
    config,
    connected,
    connect,
    disconnect,
    volume,
    setConnected,
    audioStreamerReady,
    initializeAudioStreamer
  } = useLiveAPI({
    url: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent`,
    apiKey: apiKey || ""
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Check if user is onboarded
  useEffect(() => {
    if (isInitialized && !user?.isOnboarded) {
      router.push('/onboarding');
    }
  }, [isInitialized, user, router]);

  // Event handlers - must be defined at top level, not inside useEffect
  const onContent = useCallback((data: any) => {
    try {
      console.log("Received content:", data);
      if (data.modelTurn?.parts) {
        const text = data.modelTurn.parts
          .filter((part: any) => part.text)
          .map((part: any) => part.text)
          .join("");

        if (text) {
          setCurrentAIResponse(prev => prev + text);
        }
      }
    } catch (error) {
      console.error("Error processing content:", error);
      setAudioError("Error processing AI response");
    }
  }, []);

  const onTurnComplete = useCallback(() => {
    try {
      console.log("Turn complete");
      if (currentAIResponse) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: currentAIResponse,
          role: 'assistant',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, aiMessage])
        setCurrentAIResponse("")
      }
      setIsGenerating(false)
      setIsAISpeaking(false)
      setAudioError(null) // Clear any previous errors
    } catch (error) {
      console.error("Error completing turn:", error);
      setAudioError("Error completing conversation turn");
    }
  }, [currentAIResponse]);

  const onAudio = useCallback((data: ArrayBuffer) => {
    try {
      console.log("Received audio:", data.byteLength, "bytes");

      // Debounce rapid audio updates to prevent flashbanging
      const now = Date.now();
      if (now - lastAudioUpdateRef.current > 100) { // Only update every 100ms
        lastAudioUpdateRef.current = now;
        setIsAISpeaking(true);
        setAudioError(null) // Clear any previous errors
      }
    } catch (error) {
      console.error("Error processing audio:", error);
      setAudioError("Error processing audio data");
    }
  }, []);

  const onClose = useCallback((event: CloseEvent) => {
    try {
      console.log("WebSocket closed:", event);
      // Batch state updates to prevent cascading re-renders
      setConnected(false);
      setIsListening(false);
      setIsGenerating(false);
      setIsAISpeaking(false);
      setAudioError(`Connection closed: ${event.reason || 'Unknown reason'}`);
    } catch (error) {
      console.error("Error handling WebSocket close:", error);
    }
  }, []);

  const onInterrupted = useCallback(() => {
    try {
      console.log("Audio interrupted");
      setIsAISpeaking(false);
      setAudioError(null); // Clear error on interruption
    } catch (error) {
      console.error("Error handling audio interruption:", error);
    }
  }, []);

  // Setup Live API event listeners
  useEffect(() => {
    client
      .on("content", onContent)
      .on("turncomplete", onTurnComplete)
      .on("audio", onAudio)
      .on("close", onClose)
      .on("interrupted", onInterrupted);

    return () => {
      client
        .off("content", onContent)
        .off("turncomplete", onTurnComplete)
        .off("audio", onAudio)
        .off("close", onClose)
        .off("interrupted", onInterrupted);
    };
  }, [client, onContent, onTurnComplete, onAudio, onClose, onInterrupted]);

  // Setup audio recorder
  useEffect(() => {
    const onData = (base64: string) => {
      if (connected && !isMuted) {
        client.sendRealtimeInput([
          {
            mimeType: "audio/pcm;rate=16000",
            data: base64,
          },
        ]);
      }
    };

    if (connected && !isMuted && audioRecorder) {
      audioRecorder.on("data", onData).on("volume", setInVolume).start();
    } else {
      audioRecorder.stop();
    }

    return () => {
      audioRecorder.off("data", onData).off("volume", setInVolume);
    };
  }, [connected, client, isMuted, audioRecorder]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage("")
    setIsGenerating(true)
    setShowWelcome(false)
    setCurrentAIResponse("")

    try {
      // For text chat, use the regular ChatService instead of Live API
      const allMessages = [...messages, userMessage];
      const stream = await ChatService.sendMessageUsingLocalKey(allMessages, user?.encryptionSalt);
      
      if (!stream) {
        throw new Error('No response stream received');
      }

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let aiResponse = '';
      let toolsUsed: Array<{name: string, status: string, result?: string}> = [];

      // Reset tool state for new response
      setCurrentTools([]);
      setShowTools(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim() === '') continue;
          
          try {
            const parsed = ChatService.parseStreamChunk(line);
            
            // Handle agent messages (AI responses)
            if (parsed && parsed.agent && parsed.agent.messages && parsed.agent.messages.length > 0) {
              const message = parsed.agent.messages[0];
              if (message.kwargs && message.kwargs.content) {
                aiResponse += message.kwargs.content;
                setCurrentAIResponse(aiResponse);
              }
            }
            
            // Handle tool usage - show in real-time
            if (parsed && parsed.tools && parsed.tools.messages && parsed.tools.messages.length > 0) {
              const toolMessage = parsed.tools.messages[0];
              if (toolMessage.kwargs) {
                const toolInfo = {
                  name: toolMessage.kwargs.name || 'Unknown Tool',
                  status: toolMessage.kwargs.status || 'executed',
                  result: toolMessage.kwargs.content || undefined
                };
                
                // Update tools in real-time
                setCurrentTools(prev => {
                  const existingIndex = prev.findIndex(t => t.name === toolInfo.name);
                  if (existingIndex >= 0) {
                    const updated = [...prev];
                    updated[existingIndex] = toolInfo;
                    return updated;
                  } else {
                    return [...prev, toolInfo];
                  }
                });
                
                // Show tools section when first tool is used
                if (!showTools) {
                  setShowTools(true);
                }
                
                // Also track for final message
                const existingIndex = toolsUsed.findIndex(t => t.name === toolInfo.name);
                if (existingIndex >= 0) {
                  toolsUsed[existingIndex] = toolInfo;
                } else {
                  toolsUsed.push(toolInfo);
                }
              }
            }
          } catch (e) {
            // Skip malformed chunks
            continue;
          }
        }
      }

      if (aiResponse) {
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          content: aiResponse,
          role: 'assistant',
          timestamp: new Date(),
          tools: toolsUsed.length > 0 ? toolsUsed : undefined
        }
        setMessages(prev => [...prev, aiMessage])
      }
      
      // Collapse tools section when response is complete
      setShowTools(false);
      setCurrentTools([]);
      setCurrentAIResponse("")
      setIsGenerating(false)
      console.log('Text message sent successfully')
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I encountered an error while processing your request. Please try again.",
        role: 'assistant',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      setIsGenerating(false)
    }
  }

  const handleVoiceToggle = async () => {
    const newVoiceMode = !isVoiceMode
    setIsVoiceMode(newVoiceMode)

    if (newVoiceMode) {
      // Entering voice mode - connect if not connected
      setIsListening(false)
      if (!connected && apiKey) {
        try {
          console.log('Connecting for voice mode...')
          await connect()
        } catch (error) {
          console.error('Failed to connect to Live API:', error)
        }
      }
    } else {
      // Leaving voice mode - disconnect
      setIsListening(false)
      if (connected) {
        try {
          console.log('Disconnecting from voice mode...')
          await disconnect()
        } catch (error) {
          console.error('Failed to disconnect:', error)
        }
      }
    }
  }

  const handleMicToggle = useCallback(async () => {
    if (!isVoiceMode) return

    const next = !isListening

    // Batch state updates to prevent cascading re-renders
    if (next) {
      setIsListening(true)
      setIsMuted(false) // Unmute when starting to listen
      setShowWelcome(false)

      // Start listening - ensure we're connected and AudioStreamer is ready
      if (!connected) {
        try {
          console.log('Connecting for microphone input...')
          await connect()
        } catch (error) {
          console.error('Failed to connect to Live API:', error)
          // Don't call setIsListening(false) here to avoid cascading updates
          return
        }
      }

      // Initialize AudioStreamer for output (after user interaction)
      if (!audioStreamerReady) {
        try {
          console.log('Initializing AudioStreamer for output...')
          await initializeAudioStreamer();
        } catch (error) {
          console.error('Failed to initialize AudioStreamer:', error);
          // Don't call setIsListening(false) here to avoid cascading updates
          return
        }
      }

      console.log('Microphone listening started')
    } else {
      setIsListening(false)
      setIsMuted(true) // Mute when stopping listening
      console.log('Microphone listening stopped')
    }
  }, [isVoiceMode, isListening, connected, audioStreamerReady, connect, initializeAudioStreamer])

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const copyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedMessageId(messageId)
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (err) {
      console.error('Failed to copy message:', err)
    }
  }

  const clearChat = () => {
    setMessages([])
    setShowWelcome(true)
  }

  const quickActions = [
    { title: "Write copy", icon: "✍️", color: "from-yellow-400 to-orange-400" },
    { title: "Image generation", icon: "🎨", color: "from-blue-400 to-cyan-400" },
    { title: "Create avatar", icon: "👤", color: "from-green-400 to-emerald-400" },
    { title: "Write code", icon: "💻", color: "from-pink-400 to-purple-400" },
  ]

  return (
    <>
      {/* Background with smooth transitions */}
      <div
        style={{
          width: "100%",
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -1000,
        }}
      >
        <div className={`transition-opacity duration-1000 ${isVoiceMode ? 'opacity-0' : 'opacity-100'}`}
        style={{
          width: "100%",
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -1000,
        }}
        >
          <DarkVeil 
            hueShift={280}
            noiseIntensity={0.02}
            scanlineIntensity={0.1}
            speed={0.3}
            scanlineFrequency={0.5}
            warpAmount={0.02}
          />
        </div>
        <div className={`transition-opacity duration-1000 ${isVoiceMode ? 'opacity-100' : 'opacity-0'}`}
        style={{
          width: "100%",
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -1000,
        }}
        >
          <Orb
            hue={280}
            hoverIntensity={0.5}
            rotateOnHover={false}
            activityLevel={useMemo(() =>
              isVoiceMode ? (
                isAISpeaking ? 2 : // Heavy distortion when AI is speaking
                inVolume > 0.1 ? 0.7 : // Slight distortion when user is actually speaking (has volume)
                Math.max(volume, inVolume) * 0.5 // Default based on audio levels
              ) : 0,
              [isVoiceMode, isAISpeaking, inVolume, volume]
            )}
          />
        </div>
      </div>

      <div className="min-h-screen relative">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-white/10 bg-black/20 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-medium text-white">AI Chat</h1>
                    <p className="text-sm text-white/50">
                      {isVoiceMode ? "Voice Mode" : "Text Mode"}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  onClick={clearChat}
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setIsMuted(!isMuted)}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                  onClick={connected ? disconnect : connect}
                  title={connected ? "Disconnect" : "Connect"}
                >
                  <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white/70 hover:text-white hover:bg-white/10"
                >
                  <Settings className="w-4 h-4" />
                </Button>
                
                <Button
                  onClick={handleVoiceToggle}
                  className={`px-4 py-2 rounded-full transition-all duration-300 ${
                    isVoiceMode 
                      ? "bg-gradient-to-r from-purple-400 to-pink-400 text-white" 
                      : "bg-white/10 text-white/70 hover:text-white hover:bg-white/20"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isVoiceMode ? <Mic className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                    <span className="text-sm font-medium">
                      {isVoiceMode ? "Voice" : "Text"}
                    </span>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="max-w-4xl mx-auto px-6 py-6 h-[calc(100vh-140px)] flex flex-col">
          {/* Welcome Section - Only show when no messages */}
          {showWelcome && messages.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl font-bold text-white">Welcome to NoseDive AI</h2>
                <p className="text-lg text-white/70 max-w-md">
                  Get started by typing a task and AI can do the rest. Not sure where to start?
                </p>
              </div>
              
              {/* Quick Action Cards */}
              <div className="grid grid-cols-2 gap-4 max-w-lg w-full">
                {quickActions.map((action, index) => (
                  <Card key={index} className="bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all cursor-pointer">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl mb-2">{action.icon}</div>
                      <p className="text-white/90 text-sm font-medium">{action.title}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Messages - Only show when there are messages AND not in voice mode */}
          {messages.length > 0 && !isVoiceMode && (
            <div className="flex-1 overflow-y-auto space-y-6 mb-6">
              {messages.map((message) => (
                <div
                  id={`message-${message.id}`}
                  key={message.id}
                  className={`flex gap-4 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="w-8 h-8 ring-2 ring-white/10">
                      <div className="w-full h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    </Avatar>
                  )}
                  
                  <div className={`max-w-[80%] ${message.role === 'user' ? 'order-first' : ''}`}>
                    <Card className={`bg-white/5 border-white/10 backdrop-blur-xl ${
                      message.role === 'user' ? 'bg-purple-400/10 border-purple-400/20' : ''
                    }`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                            {message.content}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-white/50 hover:text-white hover:bg-white/10 flex-shrink-0"
                            onClick={() => copyMessage(message.id, message.content)}
                          >
                            {copiedMessageId === message.id ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        
                        {/* Tool Usage Display - Collapsible */}
                        {message.tools && message.tools.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-white/10">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full justify-between text-purple-300 hover:text-purple-200 hover:bg-purple-500/20 p-2 h-auto"
                              onClick={() => {
                                const messageElement = document.getElementById(`message-${message.id}`);
                                const toolsSection = messageElement?.querySelector('.tools-section');
                                if (toolsSection) {
                                  toolsSection.classList.toggle('hidden');
                                }
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                <span className="text-xs font-medium">🛠️ Tools Used ({message.tools.length})</span>
                              </div>
                              <ChevronDown className="w-3 h-3" />
                            </Button>
                            <div className="tools-section hidden mt-2 space-y-2">
                              {message.tools.map((tool, index) => (
                                <div key={index} className="bg-white/5 rounded-md p-3 border border-purple-500/30 backdrop-blur-sm">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-purple-300 font-mono bg-purple-500/20 px-2 py-1 rounded">
                                      {tool.name}
                                    </span>
                                    <span className={`text-xs px-2 py-1 rounded ${
                                      tool.status === 'success' 
                                        ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                                        : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                                    }`}>
                                      {tool.status}
                                    </span>
                                  </div>
                                  {tool.result && (
                                    <div className="text-xs text-gray-300 font-mono bg-black/30 p-2 rounded border border-white/10">
                                      {tool.result}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-3">
                          <span className="text-xs text-white/50">
                            {message.timestamp.toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {message.role === 'assistant' && (
                            <Badge variant="secondary" className="bg-purple-400/20 text-purple-300 border-purple-400/30 text-xs">
                              AI
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {message.role === 'user' && (
                    <Avatar className="w-8 h-8 ring-2 ring-white/10">
                      <AvatarFallback className="bg-white/10 text-white">You</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              
              {isGenerating && (
                <div className="flex gap-4 justify-start">
                  <Avatar className="w-8 h-8 ring-2 ring-white/10">
                    <div className="w-full h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  </Avatar>
                  <Card className="bg-white/5 border-white/10 backdrop-blur-xl">
                    <CardContent className="p-4">
                      {currentAIResponse ? (
                        <div className="space-y-2">
                          <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                            {currentAIResponse}
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1">
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                            <span className="text-white/70 text-sm">AI is typing...</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                          <span className="text-white/70 text-sm">AI is thinking...</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Real-time Tool Usage Accordion */}
          {showTools && currentTools.length > 0 && (
            <div className="mb-4">
              <Card className="bg-white/5 border-purple-500/30 backdrop-blur-xl">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between p-4 border-b border-purple-500/20">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                      <span className="text-sm text-purple-300 font-medium">🛠️ Using Tools</span>
                      <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                        {currentTools.length}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-purple-300 hover:text-purple-200 hover:bg-purple-500/20"
                      onClick={() => setShowTools(false)}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="p-4 space-y-3">
                    {currentTools.map((tool, index) => (
                      <div key={index} className="bg-white/5 rounded-lg p-3 border border-purple-500/20 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-purple-300 font-mono bg-purple-500/20 px-2 py-1 rounded">
                              {tool.name}
                            </span>
                            {tool.status === 'executing' && (
                              <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                              </div>
                            )}
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${
                            tool.status === 'success' 
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                              : tool.status === 'executing'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                          }`}>
                            {tool.status}
                          </span>
                        </div>
                        {tool.result && (
                          <div className="text-xs text-gray-300 font-mono bg-black/30 p-2 rounded border border-white/10">
                            {tool.result}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Input Area - Centered when welcome, bottom when chatting */}
          <div className={`transition-all duration-500 ${
            showWelcome && messages.length === 0 
              ? 'flex-1 flex items-center justify-center' 
              : 'mt-auto'
          }`}>
            {isVoiceMode ? (
              <div className="flex items-center justify-center">
                <Button
                  onClick={handleMicToggle}
                  className={`w-20 h-20 rounded-full transition-all duration-300 ${
                    isListening 
                      ? "bg-gradient-to-r from-red-400 to-pink-400 animate-pulse" 
                      : "bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500"
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-8 h-8 text-white" />
                  ) : (
                    <Mic className="w-8 h-8 text-white" />
                  )}
                </Button>
              </div>
            ) : (
              <div className={`max-w-2xl mx-auto w-full ${showWelcome && messages.length === 0 ? 'text-center' : ''}`}>
                <div className="relative">
                  <Textarea
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="min-h-[60px] max-h-[120px] resize-none border-white/10 bg-white/5 text-white placeholder:text-white/50 focus:ring-2 focus:ring-purple-400/50 focus:border-purple-400/30 transition-all backdrop-blur-sm pr-12"
                    disabled={isGenerating}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isGenerating}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 transition-all text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-full"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Input Actions */}
                <div className="flex items-center justify-center gap-4 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/50 hover:text-white hover:bg-white/10"
                  >
                    <Paperclip className="w-4 h-4 mr-2" />
                    Attach
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/50 hover:text-white hover:bg-white/10"
                    onClick={handleVoiceToggle}
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Voice Message
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/50 hover:text-white hover:bg-white/10"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Browse Prompts
                  </Button>
                </div>
                
                {/* Character Count */}
                <div className="text-right mt-2">
                  <span className="text-xs text-white/50">
                    {inputMessage.length}/3,000
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Connection Status - Only show in voice mode */}
          {isVoiceMode && (
            <div className="mt-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-green-400' : 'bg-red-400'
                }`} />
                <p className="text-white/70 text-sm">
                  {connected ? 'Connected' : 'Disconnected'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${
                  audioStreamerReady ? (audioError ? 'bg-red-400' : 'bg-blue-400') : 'bg-yellow-400'
                }`} />
                <p className="text-white/70 text-sm">
                  Audio: {audioStreamerReady ? (audioError ? 'Error' : 'Ready') : 'Initializing...'}
                </p>
              </div>

              {/* Audio Error Display */}
              {audioError && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 mb-2">
                  <p className="text-red-300 text-sm">
                    ⚠️ Audio Error: {audioError}
                  </p>
                  <Button
                    onClick={() => setAudioError(null)}
                    className="mt-2 px-2 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded"
                  >
                    Dismiss
                  </Button>
                </div>
              )}

              {/* Voice Mode Status */}
              <p className="text-white/60 text-sm">
                {isListening ? (connected ? "Listening..." : "Connecting...") : (connected ? "Ready for voice chat" : "Disconnected")}
              </p>

              {inVolume > 0 && isListening && (
                <div className="flex items-center justify-center gap-2 mt-2">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1 h-4 rounded-full transition-all duration-150 ${
                          i < Math.floor(inVolume * 5) ? 'bg-green-400' : 'bg-white/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-white/50 text-xs">Input Level</span>
                </div>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <div className="text-center mt-6">
            <p className="text-xs text-white/40">
              NoseDive AI may generate inaccurate information about people, places, or facts. Model: NoseDive AI v1.0
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
