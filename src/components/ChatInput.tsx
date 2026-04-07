"use client";

import { useState, useRef, useEffect } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export default function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Auto-focus input on mount
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (trimmed && !isLoading) {
      onSend(trimmed);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 w-full p-4 md:p-6 bg-gradient-to-t from-surface via-surface to-transparent pointer-events-none z-40">
      <div className="max-w-4xl mx-auto w-full pointer-events-auto">
        <div className="bg-surface-container-lowest border border-outline-variant/20 rounded-[2rem] shadow-2xl p-2 flex items-center gap-2 backdrop-blur-md">
          <button
            className="w-12 h-12 flex items-center justify-center rounded-full text-outline hover:bg-surface-container-low transition-all shrink-0"
            title="Lampiran"
          >
            <span className="material-symbols-outlined">attach_file</span>
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none focus:ring-0 text-on-surface placeholder:text-outline/60 px-2 py-3 font-body text-sm"
            placeholder="Tanya apa aja tentang dokumen..."
            disabled={isLoading}
            id="chat-input"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className={`w-12 h-12 flex items-center justify-center rounded-full shadow-lg transition-all shrink-0
              ${
                input.trim() && !isLoading
                  ? "bg-primary text-on-primary shadow-primary/30 hover:scale-105 active:scale-95"
                  : "bg-surface-container-high text-outline cursor-not-allowed shadow-none"
              }
            `}
            id="chat-send-button"
          >
            <span
              className="material-symbols-outlined"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              send
            </span>
          </button>
        </div>
        <p className="text-center text-[10px] text-outline mt-3 font-medium uppercase tracking-widest opacity-60">
          TanyaDok AI dapat membuat kesalahan. Periksa info penting.
        </p>
      </div>
    </div>
  );
}
