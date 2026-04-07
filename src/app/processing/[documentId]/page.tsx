"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProgressCard from "@/components/ProgressCard";

interface ProcessingStatus {
  status: "uploading" | "extracting" | "embedding" | "completed" | "error";
  progress: number;
  fileName: string;
  fileSize: string;
  pageCount?: number;
  error?: string;
}

const STEP_CONFIG = [
  { label: "Upload selesai", statusKey: "uploading" },
  { label: "Lagi ekstrak teks (sedang jalan)", statusKey: "extracting" },
  { label: "Bikin pengingat pintar", statusKey: "embedding" },
  { label: "Selesai", statusKey: "completed" },
] as const;

function getSteps(currentStatus: ProcessingStatus["status"]) {
  const statusOrder = ["uploading", "extracting", "embedding", "completed"];
  const currentIndex = statusOrder.indexOf(currentStatus);

  return STEP_CONFIG.map((step, i) => ({
    label: step.label,
    status:
      i < currentIndex
        ? ("completed" as const)
        : i === currentIndex
        ? currentStatus === "completed"
          ? ("completed" as const)
          : ("processing" as const)
        : ("pending" as const),
  }));
}

export default function ProcessingPage() {
  const params = useParams();
  const router = useRouter();
  const documentId = params.documentId as string;

  const [status, setStatus] = useState<ProcessingStatus>({
    status: "extracting",
    progress: 25,
    fileName: "Dokumen.pdf",
    fileSize: "...",
  });

  const pollStatus = useCallback(async () => {
    try {
      const response = await fetch(`/api/upload/status/${documentId}`);
      if (response.ok) {
        const data = await response.json();
        setStatus(data);

        if (data.status === "completed") {
          setTimeout(() => {
            router.push(`/chat/${documentId}`);
          }, 1500);
        }
      }
    } catch (error) {
      console.error("Status polling error:", error);
    }
  }, [documentId, router]);

  useEffect(() => {
    // Poll every 2 seconds
    const interval = setInterval(pollStatus, 2000);
    // Use an async IIFE to avoid calling it directly synchronously here
    (async () => {
      await pollStatus();
    })();

    return () => clearInterval(interval);
  }, [pollStatus]);

  return (
    <>
      <Navbar variant="landing" />

      <main className="flex-grow flex flex-col items-center justify-center pt-24 pb-12 px-6 min-h-screen">
        <div className="w-full max-w-2xl space-y-12">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-extrabold font-headline tracking-tight text-on-surface">
              {status.status === "completed"
                ? "Dokumen Siap! ✅"
                : status.status === "error"
                ? "Ups, Ada Masalah ❌"
                : "Lagi Proses..."}
            </h2>
            <p className="text-lg text-on-surface-variant">
              {status.status === "completed"
                ? "Yuk langsung tanya-tanya! 👇"
                : status.status === "error"
                ? status.error || "Terjadi kesalahan saat memproses dokumen"
                : "Sabar ya... 📖 Lagi dibaca nih"}
            </p>
            {status.status === "error" && (
              <button
                onClick={() => router.push("/")}
                className="mt-4 px-6 py-3 bg-primary text-on-primary rounded-full font-semibold hover:opacity-90 transition-opacity"
              >
                Coba Upload Lagi
              </button>
            )}
          </div>

          {/* Animated SVG Visual */}
          <div className="relative flex justify-center py-8">
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full transform -rotate-12" />
            <div className="relative z-10 bg-surface-container-lowest p-8 rounded-[1rem] shadow-sm">
              <svg
                className="w-36 h-36 md:w-48 md:h-48 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" />
                <path d="M14 2V8H20" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
                <path d="M10 9H8" />
                {status.status !== "completed" && (
                  <rect
                    className="animate-pulse fill-primary-container"
                    height="1"
                    width="12"
                    x="6"
                    y="11"
                  />
                )}
              </svg>
            </div>
          </div>

          {/* Progress Card */}
          <ProgressCard
            fileName={status.fileName}
            fileSize={status.fileSize}
            pageCount={status.pageCount}
            progress={status.progress}
            steps={getSteps(status.status)}
          />

          {/* Tip Card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            <div className="md:col-span-3">
              <div className="bg-tertiary-fixed p-6 rounded-[0.75rem]">
                <div className="flex items-center gap-3 mb-2">
                  <span className="material-symbols-outlined text-tertiary">
                    lightbulb
                  </span>
                  <span className="font-headline font-bold text-tertiary text-sm uppercase tracking-wider">
                    Tip TanyaDok
                  </span>
                </div>
                <p className="text-on-tertiary-fixed text-sm leading-relaxed">
                  Sambil nunggu, kamu tau nggak? Dokumen yang panjang bisa
                  otomatis kami ringkas jadi poin-poin penting supaya kamu nggak
                  capek baca semuanya!
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center justify-center">
              <div className="w-full h-32 bg-gradient-to-br from-primary-fixed to-tertiary-fixed rounded-[0.75rem] flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-primary text-5xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center px-6">
        <p className="text-xs text-outline font-label tracking-widest uppercase">
          Powered by TanyaDok Intelligence
        </p>
      </footer>
    </>
  );
}
