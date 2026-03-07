import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useChatStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedContent, setStreamedContent] = useState("");
  const [localUserMessage, setLocalUserMessage] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sendMessage = async (message: string) => {
    setIsStreaming(true);
    setLocalUserMessage(message);
    setStreamedContent("");

    try {
      const validatedInput = api.chat.stream.input.parse({ message });
      
      const res = await fetch(api.chat.stream.path, {
        method: api.chat.stream.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
      });

      if (!res.ok) {
        throw new Error(`Ошибка сервера: ${res.statusText}`);
      }
      
      if (!res.body) throw new Error("Поток не получен");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let buffer = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          
          buffer = lines.pop() || "";
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") {
                continue;
              }
              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  setStreamedContent((prev) => prev + data.content);
                }
              } catch (e) {
                console.error("Ошибка парсинга SSE чанка:", e, "Строка:", dataStr);
              }
            }
          }
        }
      }
    } catch (error: any) {
      console.error("Stream error:", error);
      toast({
        title: "Ошибка отправки",
        description: error.message || "Не удалось получить ответ от ассистента.",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
      setLocalUserMessage(null);
      setStreamedContent("");
      // Обновляем кэш, чтобы загрузить финальное сообщение из БД
      queryClient.invalidateQueries({ queryKey: [api.messages.list.path] });
    }
  };

  return { sendMessage, isStreaming, streamedContent, localUserMessage };
}
