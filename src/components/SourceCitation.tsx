interface SourceCitationProps {
  source: string;
}

export default function SourceCitation({ source }: SourceCitationProps) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-tertiary-fixed-dim/30 border border-tertiary-fixed-dim/20">
      <span
        className="material-symbols-outlined text-[14px] text-on-tertiary-fixed-variant"
      >
        description
      </span>
      <span className="text-[11px] font-bold text-on-tertiary-fixed-variant">
        {source}
      </span>
    </div>
  );
}
