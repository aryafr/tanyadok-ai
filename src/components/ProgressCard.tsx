interface ProgressStep {
  label: string;
  status: "completed" | "processing" | "pending";
}

interface ProgressCardProps {
  fileName: string;
  fileSize: string;
  pageCount?: number;
  progress: number;
  steps: ProgressStep[];
}

export default function ProgressCard({
  fileName,
  fileSize,
  pageCount,
  progress,
  steps,
}: ProgressCardProps) {
  return (
    <div className="bg-surface-container-low p-6 md:p-8 rounded-[1rem] space-y-8">
      {/* File Information */}
      <div className="flex items-start gap-4 p-4 bg-surface-container-lowest rounded-[0.75rem]">
        <div className="p-3 bg-secondary-fixed rounded-[0.75rem] text-secondary shrink-0">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            description
          </span>
        </div>
        <div className="space-y-1 min-w-0">
          <h3 className="font-semibold text-on-surface font-headline leading-tight truncate">
            {fileName}
          </h3>
          <p className="text-sm text-on-surface-variant font-label">
            {fileSize}
            {pageCount ? ` • ${pageCount} halaman` : ""}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <span className="text-sm font-semibold text-primary font-label uppercase tracking-widest">
            Progress
          </span>
          <span className="text-3xl font-black text-primary font-headline">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-4 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] rounded-full shimmer-effect transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step List */}
      <div className="space-y-6 pt-4">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 ${
              step.status === "pending" ? "opacity-40" : ""
            }`}
          >
            <div
              className={`w-8 h-8 flex items-center justify-center rounded-full shrink-0 ${
                step.status === "completed"
                  ? "bg-primary text-on-primary"
                  : step.status === "processing"
                  ? "bg-primary-container text-on-primary-container animate-pulse"
                  : "border-2 border-outline-variant"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                {step.status === "completed"
                  ? "check"
                  : step.status === "processing"
                  ? "arrow_forward"
                  : "circle"}
              </span>
            </div>
            <div
              className={`flex-1 ${
                i < steps.length - 1
                  ? "border-b border-outline-variant/15 pb-2"
                  : ""
              }`}
            >
              <p
                className={`font-medium ${
                  step.status === "processing"
                    ? "font-bold text-primary"
                    : step.status === "completed"
                    ? "text-on-surface"
                    : "text-on-surface-variant"
                }`}
              >
                {step.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
