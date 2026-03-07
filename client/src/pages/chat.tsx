import { useState, useRef, useEffect } from "react";
import { Send, Trash2, ShieldAlert, Sparkles } from "lucide-react";
import { useMessages, useClearMessages } from "@/hooks/use-messages";
import { useChatStream } from "@/hooks/use-chat-stream";
import { useSettings } from "@/hooks/use-settings";
import { ChatMessage } from "@/components/chat-message";
import { SettingsDialog } from "@/components/settings-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { data: messages = [], isLoading: isLoadingMessages } = useMessages();
  const clearMessages = useClearMessages();
  const { sendMessage, isStreaming, streamedContent, localUserMessage } = useChatStream();
  const { data: settings } = useSettings();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamedContent, localUserMessage]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isStreaming || settings?.isActive === false) return;
    
    sendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50/50 relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="glass-header sticky top-0 z-10 w-full px-4 py-3 md:px-8 md:py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold text-slate-800">
              OSINT Ассистент
            </h1>
            <p className="text-xs md:text-sm text-slate-500 font-medium flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${settings?.isActive ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-red-500"}`}></span>
              {settings?.isActive ? "В сети" : "Отключен"}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => clearMessages.mutate()}
            disabled={clearMessages.isPending || messages.length === 0}
            className="text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Очистить чат"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
          <SettingsDialog />
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto chat-scroll p-4 md:p-8 w-full max-w-5xl mx-auto z-0">
        {isLoadingMessages ? (
          <div className="h-full flex items-center justify-center flex-col gap-4 text-slate-400">
            <Sparkles className="w-8 h-8 animate-pulse text-primary/50" />
            <p>Загрузка данных...</p>
          </div>
        ) : messages.length === 0 && !localUserMessage ? (
          <div className="h-full flex items-center justify-center">
            <div className="max-w-md text-center space-y-4 p-8 bg-white/60 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-slate-200/20">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary mb-2">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-display text-slate-800">Готов к работе</h2>
              <p className="text-slate-500 leading-relaxed">
                Задайте вопрос об OSINT инструментах, анализе утечек данных, исследовании FTP-серверов или облачных хранилищ.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col pb-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            
            {/* Optimistic User Message */}
            {localUserMessage && (
              <ChatMessage message={{ role: "user", content: localUserMessage }} />
            )}
            
            {/* Streaming Assistant Message */}
            {isStreaming && (
              <ChatMessage 
                message={{ role: "assistant", content: streamedContent }} 
                isStreaming={true} 
              />
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="p-4 md:p-6 bg-gradient-to-t from-white via-white/95 to-transparent z-10 w-full relative">
        <div className="max-w-4xl mx-auto">
          <form 
            onSubmit={handleSend}
            className="relative flex items-end gap-2 bg-white border border-slate-200 shadow-lg shadow-slate-200/40 rounded-3xl p-2 focus-within:ring-4 focus-within:ring-primary/10 focus-within:border-primary/30 transition-all duration-300"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={settings?.isActive ? "Введите команду или вопрос..." : "Бот отключен в настройках"}
              className="min-h-[56px] max-h-[200px] w-full resize-none border-0 shadow-none focus-visible:ring-0 px-4 py-3.5 bg-transparent text-slate-800 text-base placeholder:text-slate-400 chat-scroll"
              disabled={isStreaming || settings?.isActive === false}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isStreaming || settings?.isActive === false}
              className={`h-12 w-12 shrink-0 rounded-2xl transition-all duration-300 ${
                input.trim() && !isStreaming
                  ? "bg-primary text-white shadow-md shadow-primary/30 hover:scale-105"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              <Send className="w-5 h-5 ml-1" />
            </Button>
          </form>
          <div className="text-center mt-3 text-xs text-slate-400 font-medium">
            Shift + Enter для переноса строки. Enter для отправки.
          </div>
        </div>
      </footer>

    </div>
  );
}
