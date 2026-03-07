import { type Message } from "@shared/schema";
import { User, Bot, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";

interface ChatMessageProps {
  message: Pick<Message, "role" | "content">;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-6`}
    >
      <div
        className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? "flex-row-reverse" : "flex-row"} gap-4 items-end`}
      >
        {/* Avatar */}
        <div
          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-white border border-slate-200 text-primary"
          }`}
        >
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </div>

        {/* Message Bubble */}
        <div
          className={`relative px-5 py-4 rounded-2xl shadow-sm ${
            isUser
              ? "bg-gradient-to-br from-primary to-blue-600 text-white rounded-br-sm shadow-primary/20"
              : "bg-white border border-slate-100 text-slate-800 rounded-bl-sm shadow-slate-200/50"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          ) : (
            <div
              className="prose prose-slate prose-sm md:prose-base max-w-none 
              prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:text-slate-50 
              prose-headings:font-display prose-a:text-primary hover:prose-a:text-primary/80"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content || (isStreaming ? "..." : "")}
              </ReactMarkdown>
              {isStreaming && (
                <span className="inline-flex items-center ml-2 text-primary">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
