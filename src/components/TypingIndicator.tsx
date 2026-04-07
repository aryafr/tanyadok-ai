export default function TypingIndicator() {
  return (
    <div className="flex justify-start items-center gap-3 px-1 animate-fade-in-up">
      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low border border-surface-variant/10">
        <span
          className="material-symbols-outlined text-[16px] text-primary"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          auto_awesome
        </span>
        <span className="text-xs font-medium text-on-surface-variant flex items-center gap-1">
          Lagi ngetik
          <span className="flex gap-0.5 ml-1">
            <span className="w-1.5 h-1.5 bg-primary rounded-full bounce-dot" />
            <span className="w-1.5 h-1.5 bg-primary rounded-full bounce-dot" />
            <span className="w-1.5 h-1.5 bg-primary rounded-full bounce-dot" />
          </span>
        </span>
      </div>
    </div>
  );
}
