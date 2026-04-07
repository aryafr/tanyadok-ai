"use client";

import SourceCitation from "./SourceCitation";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  sources?: string[];
  onCopy?: () => void;
}

export default function ChatBubble({
  role,
  content,
  timestamp,
  sources,
  onCopy,
}: ChatBubbleProps) {
  const time =
    timestamp ||
    new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

  if (role === "user") {
    return (
      <div className="flex justify-end items-end gap-3 group animate-fade-in-up">
        <div className="flex flex-col items-end gap-1 max-w-[80%]">
          <div className="bg-primary text-on-primary px-5 py-4 rounded-[1.5rem] rounded-br-none shadow-md">
            <p className="leading-relaxed whitespace-pre-wrap">{content}</p>
          </div>
          <div className="flex items-center gap-1.5 px-2">
            <span className="text-[10px] font-medium text-outline">{time}</span>
            <span
              className="material-symbols-outlined text-[14px] text-primary"
              style={{ fontVariationSettings: "'wght' 700" }}
            >
              done_all
            </span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden mb-5 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
            person
          </span>
        </div>
      </div>
    );
  }

  // AI response
  return (
    <div className="flex justify-start items-start gap-3 animate-fade-in-up">
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-400 flex items-center justify-center shadow-sm shrink-0">
        <span
          className="material-symbols-outlined text-[18px] text-white"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          hub
        </span>
      </div>
      <div className="flex flex-col gap-3 max-w-[85%]">
        {/* AI Bubble */}
        <div className="bg-surface-container-lowest border border-surface-variant/20 p-5 rounded-[1.5rem] rounded-tl-none shadow-sm relative overflow-hidden">
          {/* Quote decoration */}
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <span className="material-symbols-outlined text-4xl">
              format_quote
            </span>
          </div>
          <div
            className="leading-relaxed text-on-surface prose-sm"
            dangerouslySetInnerHTML={{ __html: formatAIContent(content) }}
          />
        </div>

        {/* Source Citations */}
        {sources && sources.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center px-2">
            {sources.map((source, i) => (
              <SourceCitation key={i} source={source} />
            ))}
          </div>
        )}

        {/* Feedback Icons */}
        <div className="flex items-center gap-2 px-2">
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high text-outline transition-colors">
            <span className="material-symbols-outlined text-[18px]">
              thumb_up
            </span>
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high text-outline transition-colors">
            <span className="material-symbols-outlined text-[18px]">
              thumb_down
            </span>
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high text-outline transition-colors">
            <span className="material-symbols-outlined text-[18px]">
              refresh
            </span>
          </button>
          <div className="w-px h-3 bg-outline-variant mx-1" />
          <button
            onClick={onCopy}
            className="px-2 py-1 rounded hover:bg-surface-container-high text-[11px] font-medium text-outline uppercase tracking-wider"
          >
            Salin
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Format AI content to highlight document references and important info
 */
function formatAIContent(content: string): string {
  // Bold text between ** markers
  let formatted = content.replace(
    /\*\*(.*?)\*\*/g,
    '<span class="font-bold text-on-surface">$1</span>'
  );

  // Highlight source references like 📄 Sumber:
  formatted = formatted.replace(
    /(📄\s*Sumber:.*?)(?:\n|$)/g,
    '<span class="block mt-2 text-sm text-on-surface-variant font-medium">$1</span>'
  );

  // Convert newlines to paragraphs
  formatted = formatted
    .split("\n\n")
    .map((p) => `<p class="mt-3 first:mt-0">${p}</p>`)
    .join("");

  return formatted;
}
