"use client";

import { useState, DragEvent } from "react";
import { useRouter } from "next/navigation";

export function useAgreementUpload() {
  const router = useRouter();
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<number>(0); // 0 = idle, 1 = upload, 2 = extract, 3 = analyze, 4 = done
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  async function handleSubmit() {
    // 1. Client-side Validation
    if (mode === "pdf") {
      if (!file) {
        setError("Please select a PDF file");
        return;
      }
    } else {
      if (!rawText.trim()) {
        setError("Please paste agreement text");
        return;
      }
      if (rawText.trim().length <= 50) {
        setError("Agreement text seems too short.");
        return;
      }
    }

    setLoading(true);
    setError(null);
    setStep(1);

    let retries = 0;
    let success = false;

    while (!success && retries < 3) {
      try {
        let text = "";
        if (mode === "pdf") {
          const formData = new FormData();
          formData.append("file", file!);

          setStep(2);
          const pdfResponse = await fetch("/api/agreements/upload", {
            method: "POST",
            body: formData,
          });

          const data = await pdfResponse.json();
          if (!pdfResponse.ok) {
            if (pdfResponse.status < 500) {
              setError(data.error || "Failed to process PDF");
              setStep(0);
              setLoading(false);
              return;
            }
            throw new Error(data.error || "Failed to process PDF");
          }
          text = data.text;
        } else {
          text = rawText;
        }
        setStep(3);

        const res = await fetch("/api/agreements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agreement_text: text }),
        });

        const data = await res.json();
        if (!res.ok) {
          if (res.status < 500) {
            setError(data.error || "Analysis failed");
            setStep(0);
            setLoading(false);
            return;
          }
          throw new Error(data.error || "Analysis failed");
        }

        setStep(4);
        success = true;
        setRedirecting(true);
        router.push(
          `/dashboard/agreements/agreement/${data?.agreement?._id}`
        );
      } catch (err: any) {
        retries++;
        if (retries >= 3) {
          setError(err.message || "Upload failed. Please try again.");
          setStep(0);
          setLoading(false);
        } else {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    }
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        setError("Only PDF files are supported.");
      }
    }
  }

  const steps = [
    { id: 1, label: "Upload" },
    { id: 2, label: "Extract" },
    { id: 3, label: "Analyze" },
    { id: 4, label: "Done" },
  ];

  return {
    mode,
    setMode,
    file,
    setFile,
    rawText,
    setRawText,
    loading,
    step,
    error,
    dragActive,
    redirecting,
    handleSubmit,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    steps,
  };
}
