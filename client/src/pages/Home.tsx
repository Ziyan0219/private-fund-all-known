/**
 * AMAC Policy Search - Home Page
 * Design Philosophy: Glassmorphic Realism
 * - Multi-layered depth with transparency
 * - Frosted glass effects with backdrop-filter
 * - Light, airy, trustworthy atmosphere
 * - Sky blue (#007AFF) and aurora purple (#AF52DE) palette
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, FileText, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Streamdown } from 'streamdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSearch = async () => {
    if (!query.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery("");
    setIsLoading(true);

    // Add assistant message placeholder
    const assistantMessage: Message = { role: 'assistant', content: '', isStreaming: true };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      abortControllerRef.current = new AbortController();
      
      const response = await fetch('https://4vmqg32xkq.coze.site/stream_run', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6ImEzZmJiNmFhLTkxY2EtNGE5OC1iMTdjLWQzZDk3NDlkY2RjYSJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbInhTZHhlZnNJa0hDZGw2TFFhSTBjd1pRY1d5R094UkFSIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzY2NjM2NTQzLCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NTg2OTA1MzA4NjUyMzcyMDE0Iiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NTg3NjQ2MTc3MzQwODE3NDQ4In0.A3Libl9ECoC4mNM3xr-vznqM5SsTvGGBEZjIA4WYgrKGEI_D-mjAeFSAK5INXbnskizOw-S3tJAHy29m6OBSOzTJAf-xZseskrZAryuTAyW-lviDCTw5YmTHQT3Tz9mOjnAf6NnO_Ln3iwqLKFueKffPOMniarlFt3XzJcDBnxtsCSCZKe8yVgMsA3InOklx7b_JICqAQGa_WoyBKf-iTIhW9G8Le0Qh8Yso1wr8pSX2y9Jy6R2_m4dvZpWJQnR7cG5UI1aWLaQ1o5jm8UyILajNeunNp2XGbXdu6l_5-LcEL32prKQ5Vf3zpPurjLkOrteGi0345VqslJsqBE4wsQ',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: {
            query: {
              prompt: [
                {
                  type: 'text',
                  content: {
                    text: query
                  }
                }
              ]
            }
          },
          type: 'query',
          project_id: 7586892540054421550
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6);
                const data = JSON.parse(jsonStr);
                
                if (data.type === 'answer' && data.content?.answer) {
                  accumulatedContent += data.content.answer;
                  
                  setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage.role === 'assistant') {
                      lastMessage.content = accumulatedContent;
                    }
                    return newMessages;
                  });
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }

      // Mark streaming as complete
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage.role === 'assistant') {
          lastMessage.isStreaming = false;
        }
        return newMessages;
      });

    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted');
      } else {
        console.error('Search error:', error);
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage.role === 'assistant') {
            lastMessage.content = '抱歉，查询过程中出现错误，请稍后重试。';
            lastMessage.isStreaming = false;
          }
          return newMessages;
        });
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div 
        className="fixed inset-0 -z-10 animate-gradient"
        style={{
          background: 'linear-gradient(135deg, #E8F4F8 0%, #D6E9F5 25%, #C4DFF0 50%, #D6E9F5 75%, #E8F4F8 100%)',
        }}
      />
      
      {/* Background image overlay */}
      <div 
        className="fixed inset-0 -z-10 opacity-40"
        style={{
          backgroundImage: 'url(/images/hero-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Header */}
      <header className="container py-6">
        <nav className="glass-card rounded-2xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AMAC 政策检索
              </h1>
              <p className="text-xs text-muted-foreground">私募基金监管政策智能助手</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="glass-card">
              <Sparkles className="w-3 h-3 mr-1" />
              AI 驱动
            </Badge>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {messages.length === 0 ? (
          /* Hero Section - Only show when no messages */
          <div className="max-w-4xl mx-auto">
            {/* Hero Title */}
            <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
                专业的 AMAC 监管政策检索
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                基于中国证券投资基金业协会官方数据，提供政策条款解析、合规指引及生命周期管理
              </p>
            </div>

            {/* Search Box */}
            <div className="glass-card rounded-3xl p-8 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="例如：私募基金管理人的登记要求是什么？"
                    className="pl-12 h-14 text-lg bg-white/50 border-white/30 focus:bg-white/70 transition-all"
                    disabled={isLoading}
                  />
                </div>
                <Button 
                  onClick={handleSearch}
                  disabled={isLoading || !query.trim()}
                  size="lg"
                  className="h-14 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      搜索中
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      搜索
                    </>
                  )}
                </Button>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-sm text-muted-foreground">热门搜索：</span>
                {['私募基金登记', '信息披露要求', '合规自查', '政策更新'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="text-sm px-3 py-1 rounded-full bg-white/50 hover:bg-white/70 border border-white/30 transition-all hover:scale-105"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
              <Card className="glass-card border-white/30 hover:scale-105 transition-transform">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-3">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>政策条款解析</CardTitle>
                  <CardDescription>
                    深度解读监管政策条款，提供专业的法规解释和应用指导
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="glass-card border-white/30 hover:scale-105 transition-transform delay-75">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>合规指引</CardTitle>
                  <CardDescription>
                    提供针对性的合规建议，帮助私募基金管理人满足监管要求
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="glass-card border-white/30 hover:scale-105 transition-transform delay-150">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mb-3">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>生命周期管理</CardTitle>
                  <CardDescription>
                    自动跟踪政策更新与废止，确保信息的时效性和准确性
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        ) : (
          /* Chat Interface - Show when there are messages */
          <div className="max-w-4xl mx-auto">
            {/* Compact Search Bar */}
            <div className="glass-card rounded-2xl p-4 mb-6 sticky top-20 z-10">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="继续提问..."
                    className="pl-10 h-11 bg-white/50 border-white/30 focus:bg-white/70 transition-all"
                    disabled={isLoading}
                  />
                </div>
                <Button 
                  onClick={handleSearch}
                  disabled={isLoading || !query.trim()}
                  className="h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`animate-in fade-in slide-in-from-bottom-2 duration-500 ${
                    message.role === 'user' ? 'flex justify-end' : ''
                  }`}
                >
                  {message.role === 'user' ? (
                    <div className="max-w-[80%] glass-card rounded-2xl px-6 py-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20">
                      <p className="text-foreground whitespace-pre-wrap">{message.content}</p>
                    </div>
                  ) : (
                    <Card className="glass-card border-white/30">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            {message.content ? (
                              <div className="prose prose-sm max-w-none">
                                <Streamdown>{message.content}</Streamdown>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>正在思考...</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="container py-8 mt-16">
        <div className="glass-card rounded-2xl px-6 py-4 text-center text-sm text-muted-foreground">
          <p>
            数据来源：中国证券投资基金业协会（AMAC）官方网站 | 
            <a href="https://www.amac.org.cn" target="_blank" rel="noopener noreferrer" className="ml-2 text-primary hover:underline">
              访问 AMAC 官网
            </a>
          </p>
          <p className="mt-2 text-xs">
            本平台提供的信息仅供参考，具体政策解释以官方文件为准
          </p>
        </div>
      </footer>
    </div>
  );
}
