"use client";

import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

interface LessonNavigationProps {
  hasPrevious: boolean;
  hasNext: boolean;
  isSaving: boolean;
  onPrevious: () => void;
  onCompleteAndContinue: () => void;
}

export function LessonNavigation({
  hasPrevious,
  hasNext,
  isSaving,
  onPrevious,
  onCompleteAndContinue,
}: LessonNavigationProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6">
      <button
        type="button"
        disabled={!hasPrevious}
        onClick={onPrevious}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowLeft className="h-4 w-4" />
        Lección anterior
      </button>

      <button
        type="button"
        disabled={isSaving}
        onClick={onCompleteAndContinue}
        className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60"
      >
        {isSaving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : null}
        {hasNext ? "Completar y continuar" : "Finalizar curso"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
