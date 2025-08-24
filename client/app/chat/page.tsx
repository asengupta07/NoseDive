"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useUser } from "@/lib/user-context"
import { ChatService, ChatMessage } from "@/lib/chat-service"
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
  HelpCircle
} from "lucide-react"
import DarkVeil from "@/components/DarkVeil/DarkVeil"
import Orb from "@/components/Orb/Orb"

export default function AIChatPage() {
  const router = useRouter();
  const { user, isInitialized } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentAIResponse, setCurrentAIResponse] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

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

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !user?.privateKey) return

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
      // Send message to AI agent
      const stream = await ChatService.sendMessage([...messages, userMessage], user.privateKey);
      
      if (stream) {
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let fullResponse = "";
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(line => line.trim());
          
          for (const line of lines) {
            console.log('Processing line:', line); // Debug log
            const parsed = ChatService.parseStreamChunk(line);
            if (parsed && parsed.agent?.messages) {
              const lastMessage = parsed.agent.messages[parsed.agent.messages.length - 1];
              console.log('Last message:', lastMessage); // Debug log
              if (lastMessage?.kwargs?.content) {
                const newContent = lastMessage.kwargs.content;
                console.log('New content:', newContent); // Debug log
                fullResponse += newContent;
                setCurrentAIResponse(fullResponse);
              }
            }
          }
        }
        
        // Add the complete AI response to messages
        if (fullResponse) {
          const aiMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            content: fullResponse,
            role: 'assistant',
            timestamp: new Date()
          }
          setMessages(prev => [...prev, aiMessage])
          setCurrentAIResponse("")
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I encountered an error while processing your request. Please try again.",
        role: 'assistant',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsGenerating(false)
    }
  }

  const handleVoiceToggle = () => {
    setIsVoiceMode(!isVoiceMode)
    if (isVoiceMode) {
      setIsListening(false)
    }
  }

  const handleMicToggle = () => {
    if (!isVoiceMode) return
    setIsListening(!isListening)
    setShowWelcome(false)
    // Here you would implement actual voice recording logic
  }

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
            hoverIntensity={0.3}
            rotateOnHover={true}
            forceHoverState={isListening || isGenerating}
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

          {/* Messages - Only show when there are messages */}
          {messages.length > 0 && (
            <div className="flex-1 overflow-y-auto space-y-6 mb-6">
              {messages.map((message) => (
                <div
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

          {/* Voice Mode Status */}
          {isVoiceMode && (
            <div className="mt-4 text-center">
              <p className="text-white/70 text-sm">
                {isListening 
                  ? "Listening... Click to stop" 
                  : "Click the microphone to start voice chat"
                }
              </p>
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
