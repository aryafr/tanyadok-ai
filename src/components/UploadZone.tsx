"use client";

import { useCallback, useState, useRef } from "react";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  isUploading: boolean;
}

export default function UploadZone({
  onFileSelected,
  isUploading,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  const validateFile = useCallback(
    (file: File): boolean => {
      setError(null);

      if (file.type !== "application/pdf") {
        setError("File harus berformat PDF ya!");
        return false;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError("Ukuran file maksimal 5MB. Coba compress dulu ya!");
        return false;
      }

      return true;
    },
    [MAX_FILE_SIZE]
  );

  const handleFile = useCallback(
    (file: File) => {
      if (validateFile(file)) {
        onFileSelected(file);
      }
    },
    [validateFile, onFileSelected]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="relative group">
        {/* Decorative background glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-[2.5rem] blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200" />

        {/* Upload Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative bg-surface-container-lowest border-2 border-dashed rounded-[1rem] p-12 md:p-20 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer
            ${
              isDragging
                ? "border-primary bg-primary-fixed/20 scale-[1.02]"
                : "border-outline-variant hover:border-primary"
            }
            ${isUploading ? "opacity-70 pointer-events-none" : ""}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleChange}
            className="hidden"
            id="pdf-upload-input"
          />

          <div className="w-20 h-20 bg-primary-fixed rounded-full flex items-center justify-center mb-6">
            {isUploading ? (
              <span className="material-symbols-outlined text-primary text-4xl animate-spin">
                progress_activity
              </span>
            ) : (
              <span className="material-symbols-outlined text-primary text-4xl">
                upload_file
              </span>
            )}
          </div>

          {isUploading ? (
            <>
              <h3 className="text-2xl font-bold text-on-surface mb-2 font-headline">
                Lagi upload... ⏳
              </h3>
              <p className="text-on-surface-variant font-medium">
                Tunggu sebentar ya, file lagi dikirim ke server
              </p>
            </>
          ) : (
            <>
              <h3 className="text-xl md:text-2xl font-bold text-on-surface mb-2 font-headline">
                Seret PDF ke sini atau klik buat pilih 📄
              </h3>
              <p className="text-on-surface-variant font-medium">
                Maksimal 5MB ya, biar prosesnya secepat kilat!
              </p>
              <button
                type="button"
                className="mt-8 px-8 py-4 bg-primary text-on-primary rounded-full font-bold shadow-lg hover:bg-primary-container transition-all active:scale-95"
              >
                Pilih File Sekarang
              </button>
            </>
          )}

          {error && (
            <div className="mt-4 px-4 py-2 rounded-full bg-error-container text-on-error-container text-sm font-medium animate-fade-in-up">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
