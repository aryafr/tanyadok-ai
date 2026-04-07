"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ChatBubble from "@/components/ChatBubble";
import ChatInput from "@/components/ChatInput";
import TypingIndicator from "@/components/TypingIndicator";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sources?: string[];
}

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const documentId = params.documentId as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [documentName, setDocumentName] = useState("Dokumen.pdf");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch document info on mount
  useEffect(() => {
    async function fetchDocInfo() {
      try {
        const res = await fetch(`/api/upload/status/${documentId}`);
        if (res.ok) {
          const data = await res.json();
          setDocumentName(data.fileName || "Dokumen.pdf");
        }
      } catch {
        // Silently fail
      }
    }
    fetchDocInfo();
  }, [documentId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = useCallback(
    async (content: string) => {
      const timestamp = new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp,
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, userMessage].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            documentId,
          }),
        });

        if (!response.ok) {
          throw new Error("Chat request failed");
        }

        // Handle streaming response
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        const aiMessageId = `ai-${Date.now()}`;
        const aiTimestamp = new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        });

        let fullContent = "";
        let sources: string[] = [];

        // Add empty AI message that will be streamed into
        setMessages((prev) => [
          ...prev,
          {
            id: aiMessageId,
            role: "assistant",
            content: "",
            timestamp: aiTimestamp,
            sources: [],
          },
        ]);

        setIsLoading(false);

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });

            // Append raw text chunk directly since we're using toTextStreamResponse()
            fullContent += chunk;

            // Update the AI message content
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMessageId
                  ? { ...m, content: fullContent, sources }
                  : m
              )
            );
          }
        }
      } catch (error) {
        console.error("Chat error:", error);
        setIsLoading(false);

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          role: "assistant",
          content:
            "Ups, ada yang salah nih. Coba tanya lagi ya! 😅",
          timestamp: new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        setMessages((prev) => [...prev, errorMessage]);
      }
    },
    [messages, documentId]
  );

  const handleCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content).catch(console.error);
  }, []);

  return (
    <>
      <Navbar
        variant="chat"
        documentName={documentName}
        onBack={() => router.push("/")}
        onNewChat={() => router.push("/")}
      />

      {/* Main Chat Canvas */}
      <main className="relative min-h-screen pt-24 pb-32 max-w-4xl mx-auto px-4 md:px-6">
        <div className="space-y-12">
          {/* Welcome Message */}
          <div className="flex flex-col items-center text-center space-y-4 py-8 animate-fade-in-up">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-container flex items-center justify-center shadow-lg">
              <span
                className="material-symbols-outlined text-on-primary text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
            </div>
            <div className="space-y-2">
              <h2 className="font-headline text-2xl font-extrabold tracking-tight text-on-surface">
                👋 Dokumen siap!
              </h2>
              <p className="text-on-surface-variant max-w-xs mx-auto leading-relaxed">
                Tanya apa aja tentang isi dokumen ini. Gak usah malu-malu 😊
              </p>
            </div>
          </div>

          {/* Message History */}
          <div className="space-y-8">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
                sources={message.sources}
                onCopy={
                  message.role === "assistant"
                    ? () => handleCopy(message.content)
                    : undefined
                }
              />
            ))}

            {/* Typing Indicator */}
            {isLoading && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* Floating Input */}
      <ChatInput onSend={handleSend} isLoading={isLoading} />

      {/* Background Decorations */}
      <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
    </>
  );
}
