"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import UploadZone from "@/components/UploadZone";

export default function HomePage() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelected = async (file: File) => {
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload gagal");
      }

      const data = await response.json();
      router.push(`/processing/${data.documentId}`);
    } catch (error) {
      console.error("Upload error:", error);
      setIsUploading(false);
    }
  };

  return (
    <>
      <Navbar variant="landing" />

      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-16 space-y-6" id="hero">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-fixed text-on-primary-fixed font-semibold text-sm mb-4">
            <span className="mr-2">✨</span> Cara termudah memahami dokumen
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-on-surface leading-tight font-headline">
            Tanya Dokumenmu <br />
            <span className="text-primary">Langsung Dijawab</span> ✨
          </h1>
          <p className="text-lg md:text-xl text-on-surface-variant max-w-2xl mx-auto font-medium">
            Upload PDF, tanya apa aja, jawabannya muncul langsung! Hemat waktu
            bacanya, lebih banyak waktu buat eksekusi.
          </p>
        </section>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {[
            { emoji: "⚡", label: "Cepat" },
            { emoji: "🎯", label: "Tepat" },
            { emoji: "🔒", label: "Aman" },
          ].map(({ emoji, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-surface-container-low text-on-surface font-semibold shadow-sm border border-outline-variant/10"
            >
              <span>{emoji}</span> {label}
            </div>
          ))}
        </div>

        {/* Upload Zone */}
        <UploadZone
          onFileSelected={handleFileSelected}
          isUploading={isUploading}
        />

        {/* Example Questions Bento Grid */}
        <div className="max-w-4xl mx-auto mt-16 space-y-6">
          <h4 className="text-center text-sm font-bold uppercase tracking-widest text-outline">
            Bisa tanya hal-hal kayak...
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                question: '"Cuti tahunan berapa hari?"',
                desc: "Langsung cari di buku panduan karyawan.",
              },
              {
                question: '"Apa poin utama bab 3?"',
                desc: "Rangkum materi kuliah dalam sekejap.",
              },
              {
                question: '"Kapan deadline proyek ini?"',
                desc: "Ekstrak tanggal penting dari kontrak.",
              },
            ].map(({ question, desc }) => (
              <div
                key={question}
                className="p-6 bg-surface-container-low rounded-[1rem] hover:bg-surface-container-high transition-colors cursor-pointer border border-transparent hover:border-primary-fixed"
              >
                <p className="text-on-surface font-semibold text-lg">
                  {question}
                </p>
                <p className="mt-2 text-sm text-on-surface-variant">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Info Section */}
        <div
          className="max-w-7xl mx-auto mt-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          id="about"
        >
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight font-headline">
              Baca dokumen ratusan halaman gak perlu pusing lagi 📚
            </h2>
            <p className="text-lg text-on-surface-variant">
              TanyaDok menggunakan teknologi AI terkini untuk memahami konteks
              dokumenmu secara mendalam. Bukan cuma cari kata kunci, tapi paham
              maksudnya.
            </p>
            <div className="flex gap-6 flex-wrap">
              {["Tanpa Akun", "Gratis"].map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-primary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <span className="font-semibold">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative rounded-[1rem] overflow-hidden shadow-2xl bg-gradient-to-br from-primary-fixed to-surface-container-high h-80 flex items-center justify-center">
            <div className="text-center space-y-4 p-8">
              <span
                className="material-symbols-outlined text-primary text-6xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                smart_toy
              </span>
              <p className="text-on-surface-variant font-headline font-bold text-xl">
                AI-Powered Document Q&A
              </p>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent" />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-2xl font-bold text-blue-700 tracking-tight font-headline">
              TanyaDok
            </span>
            <p className="text-on-surface-variant text-sm">
              Santai tapi Terpercaya. © 2026 TanyaDok Indonesia.
            </p>
          </div>
          <div className="flex gap-8">
            <a
              className="text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors"
              href="#"
            >
              Kebijakan Privasi
            </a>
            <a
              className="text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors"
              href="#"
            >
              Bantuan
            </a>
            <a
              className="text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors"
              href="#"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Background Decorations */}
      <div className="fixed top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
    </>
  );
}
