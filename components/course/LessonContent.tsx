"use client";

import { useState } from "react";
import { Clock, Download, FileText, Lock, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/types/database";

interface LessonContentProps {
  lesson: Lesson;
}

type TabKey = "contenido" | "recursos" | "notas" | "preguntas";

export function LessonContent({ lesson }: LessonContentProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("notas");

  const resourceCount = lesson.pdf_url ? 1 : 0;

  const tabs: { key: TabKey; label: string }[] = [
    { key: "contenido", label: "Contenido" },
    { key: "recursos", label: `Recursos (${resourceCount})` },
    { key: "notas", label: "Notas" },
    { key: "preguntas", label: "Preguntas" },
  ];

  // Renderizado sencillo y limpio de Markdown/listas numeradas
  const renderMarkdown = (text: string | null) => {
    if (!text) {
      return (
        <p className="text-sm text-slate-500">
          No hay notas disponibles para esta lección.
        </p>
      );
    }

    const lines = text.split("\n").filter((line) => line.trim() !== "");

    return (
      <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("### ")) {
            return (
              <h3
                key={idx}
                className="pt-1 text-base font-bold text-slate-900"
              >
                {trimmed.replace("### ", "")}
              </h3>
            );
          }
          if (/^\d+\.\s/.test(trimmed)) {
            return (
              <p key={idx} className="pl-2 font-normal text-slate-700">
                {trimmed}
              </p>
            );
          }
          if (trimmed.startsWith("- ")) {
            return (
              <p key={idx} className="pl-3 text-slate-700">
                • {trimmed.slice(2)}
              </p>
            );
          }
          return <p key={idx}>{trimmed}</p>;
        })}
      </div>
    );
  };

  const now = new Date();
  const opensAt = lesson.opens_at ? new Date(lesson.opens_at) : null;
  const closesAt = lesson.closes_at ? new Date(lesson.closes_at) : null;
  const isBeforeOpen = opensAt ? now < opensAt : false;
  const isAfterClose = closesAt ? now > closesAt : false;
  const isLockedBySchedule = isBeforeOpen || isAfterClose;

  const formatDate = (d: Date) =>
    d.toLocaleString("es-PE", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="space-y-6">
      {/* Aviso de calificación y horario */}
      {(lesson.is_gradable || opensAt || closesAt) && (
        <div className="flex flex-wrap items-center gap-2">
          {lesson.is_gradable && (
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4F46E5]">
              Calificable{lesson.grading_category ? ` • ${lesson.grading_category}` : ""}
            </span>
          )}
          {opensAt && isBeforeOpen && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
              <Clock className="h-3.5 w-3.5" />
              Abre el {formatDate(opensAt)}
            </span>
          )}
          {closesAt && !isAfterClose && !isBeforeOpen && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <Clock className="h-3.5 w-3.5" />
              Disponible hasta el {formatDate(closesAt)}
            </span>
          )}
          {closesAt && isAfterClose && (
            <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
              <Lock className="h-3.5 w-3.5" />
              Cerró el {formatDate(closesAt)}
            </span>
          )}
        </div>
      )}

      {/* Bloqueo por horario o Reproductor de Video/PDF Iframe 16:9 */}
      {isLockedBySchedule ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-10 text-center shadow-2xs">
          <Lock className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            {isBeforeOpen
              ? "Evaluación aún no disponible"
              : "El plazo de esta evaluación ha finalizado"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {isBeforeOpen && opensAt
              ? `Estará habilitada a partir del ${formatDate(opensAt)}.`
              : closesAt
              ? `Estuvo disponible hasta el ${formatDate(closesAt)}.`
              : "Consulta con tu docente."}
          </p>
        </div>
      ) : (
        lesson.iframe_url && (
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-950 shadow-sm">
            <div className="aspect-video w-full">
              <iframe
                src={lesson.iframe_url}
                title={lesson.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )
      )}

      {/* Encabezado de Lección */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {lesson.title}
        </h1>
      </div>

      {/* Sistema de Pestañas (Tabs) */}
      <div className="border-b border-[#E2E8F0]">
        <nav className="-mb-px flex gap-6 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "border-b-2 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "border-[#4F46E5] text-slate-900"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenido según la pestaña activa */}
      <div className="min-h-[140px]">
        {(activeTab === "notas" || activeTab === "contenido") && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-3 text-base font-bold text-slate-900">
                {activeTab === "notas"
                  ? "Notas de la lección"
                  : "Contenido de la lección"}
              </h2>
              {renderMarkdown(lesson.content_markdown)}
            </div>

            {/* Tarjeta de descarga de PDF al pie */}
            {lesson.pdf_url && (
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {lesson.pdf_name || "Material de lectura.pdf"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {lesson.pdf_size || "Documento PDF descargable"}
                    </div>
                  </div>
                </div>

                <a
                  href={lesson.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  <Download className="h-4 w-4" />
                  Descargar PDF
                </a>
              </div>
            )}
          </div>
        )}

        {activeTab === "recursos" && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Recursos descargables
            </h2>
            {lesson.pdf_url ? (
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {lesson.pdf_name || "Material de lectura.pdf"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {lesson.pdf_size || "Documento PDF descargable"}
                    </div>
                  </div>
                </div>

                <a
                  href={lesson.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  <Download className="h-4 w-4" />
                  Descargar PDF
                </a>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Esta lección no tiene archivos adjuntos.
              </p>
            )}
          </div>
        )}

        {activeTab === "preguntas" && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              Espacio de preguntas del Instituto Avanza
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              ¿Tienes dudas sobre esta lección? Próximamente podrás debatir aquí
              con tus compañeros y profesores.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
