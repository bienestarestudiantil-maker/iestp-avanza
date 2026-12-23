"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  GripVertical,
  Lock,
  Pencil,
  PlayCircle,
  Plus,
  Video,
  AlignLeft,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Lesson, ModuleWithLessons } from "@/types/database";

interface CourseSidebarProps {
  courseId: string;
  courseTitle: string;
  modules: ModuleWithLessons[];
  activeLessonId: string;
  completedLessonIds: string[];
  unlockedModuleMax?: number;
  isAdmin?: boolean;
  onSelectLesson: (lesson: Lesson) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function CourseSidebar({
  courseId,
  courseTitle,
  modules,
  activeLessonId,
  completedLessonIds,
  unlockedModuleMax = 999,
  isAdmin = false,
  onSelectLesson,
  isOpenMobile,
  onCloseMobile,
}: CourseSidebarProps) {
  const [editMode, setEditMode] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [moduleTitleDraft, setModuleTitleDraft] = useState("");
  const [moduleSubtitleDraft, setModuleSubtitleDraft] = useState("");
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [draggedLessonId, setDraggedLessonId] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonTitleDraft, setLessonTitleDraft] = useState("");

  const handleSaveLessonName = async (lessonId: string) => {
    if (!lessonTitleDraft.trim()) return;
    const supabase = createClient();
    await supabase
      .from("lessons")
      .update({ title: lessonTitleDraft.trim() })
      .eq("id", lessonId);
    setEditingLessonId(null);
    window.location.reload();
  };

  const handleSaveModuleName = async (moduleId: string) => {
    const supabase = createClient();
    await supabase
      .from("modules")
      .update({
        title: moduleTitleDraft,
        subtitle: moduleSubtitleDraft || null,
      })
      .eq("id", moduleId);
    setEditingModuleId(null);
    window.location.reload();
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    const supabase = createClient();
    await supabase.from("modules").insert({
      course_id: courseId,
      title: newSectionTitle.trim(),
      order_index: modules.length + 1,
    });
    setNewSectionTitle("");
    window.location.reload();
  };

  const handleMoveModule = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= modules.length) return;
    const reordered = [...modules];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const supabase = createClient();
    await Promise.all(
      reordered.map((m, idx) =>
        supabase.from("modules").update({ order_index: idx + 1 }).eq("id", m.id)
      )
    );
    window.location.reload();
  };

  const handleDropLesson = async (
    modLessons: Lesson[],
    targetLessonId: string
  ) => {
    if (!draggedLessonId || draggedLessonId === targetLessonId) return;
    const fromIdx = modLessons.findIndex((l) => l.id === draggedLessonId);
    const toIdx = modLessons.findIndex((l) => l.id === targetLessonId);
    if (fromIdx === -1 || toIdx === -1) return;
    const reordered = [...modLessons];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const supabase = createClient();
    await Promise.all(
      reordered.map((l, idx) =>
        supabase.from("lessons").update({ order_index: idx + 1 }).eq("id", l.id)
      )
    );
    setDraggedLessonId(null);
    window.location.reload();
  };

  const handleMoveLesson = async (
    modLessons: Lesson[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= modLessons.length) return;
    const reordered = [...modLessons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const supabase = createClient();
    await Promise.all(
      reordered.map((l, idx) =>
        supabase.from("lessons").update({ order_index: idx + 1 }).eq("id", l.id)
      )
    );
    window.location.reload();
  };

  const handleMoveLessonToModule = async (
    lessonId: string,
    newModuleId: string
  ) => {
    const supabase = createClient();
    await supabase
      .from("lessons")
      .update({ module_id: newModuleId, order_index: 99 })
      .eq("id", lessonId);
    window.location.reload();
  };
  // Por defecto abrimos el módulo que contiene la lección activa
  const activeModuleId =
    modules.find((m) => m.lessons.some((l) => l.id === activeLessonId))?.id ??
    modules[0]?.id;

  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (activeModuleId) initial[activeModuleId] = true;
    return initial;
  });

  const toggleModule = (moduleId: string) => {
    setOpenModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = completedLessonIds.length;
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const getLessonIcon = (type: Lesson["type"], isActive: boolean) => {
    const baseClass = cn(
      "h-4 w-4 shrink-0",
      isActive ? "text-[#4F46E5]" : "text-slate-400"
    );
    if (isActive && type === "video") {
      return <PlayCircle className="h-4 w-4 shrink-0 text-[#4F46E5]" />;
    }
    switch (type) {
      case "video":
        return <Video className={baseClass} />;
      case "pdf":
        return <FileText className={baseClass} />;
      case "text":
        return <AlignLeft className={baseClass} />;
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Encabezado del Temario */}
      <div className="border-b border-[#E2E8F0] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Temario del Curso
          </h2>
          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  editMode
                    ? "bg-[#4F46E5] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                <Pencil className="h-3 w-3" />
                {editMode ? "Listo" : "Editar"}
              </button>
            )}
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
              aria-label="Cerrar temario"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-2.5 inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
          {courseTitle}
        </div>

        {/* Widget de Progreso */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">
              Progreso del curso
            </span>
            <span className="font-semibold text-slate-700">
              {progressPercent}% completado
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            {completedCount} de {totalLessons} lecciones completadas
          </p>
        </div>
      </div>

      {/* Acordeón de Módulos */}
      <div className="flex-1 overflow-y-auto p-3">
        {editMode && (
          <form
            onSubmit={handleAddSection}
            className="mb-3 flex items-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 p-2"
          >
            <input
              type="text"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="Nueva sección (ej. EVALUACIONES)"
              className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs focus:border-[#4F46E5] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#4F46E5] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              title="Agregar sección"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
        <div className="space-y-2">
          {modules.map((mod, modIndex) => {
            const isOpen = !!openModules[mod.id];
            const allCompleted =
              mod.lessons.length > 0 &&
              mod.lessons.every((l) => completedLessonIds.includes(l.id));
            const isLocked = modIndex + 1 > unlockedModuleMax;

            return (
              <div
                key={mod.id}
                onDragOver={(e) => editMode && e.preventDefault()}
                onDrop={() => {
                  if (editMode && draggedLessonId) {
                    const alreadyInModule = mod.lessons.some(
                      (l) => l.id === draggedLessonId
                    );
                    if (!alreadyInModule) {
                      handleMoveLessonToModule(draggedLessonId, mod.id);
                      setDraggedLessonId(null);
                    }
                  }
                }}
                className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
              >
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && toggleModule(mod.id)}
                  className="flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="flex items-start gap-2.5">
                    {allCompleted ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300 text-[10px] font-bold text-slate-500">
                        {modIndex + 1}
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {mod.title}
                      </div>
                      {mod.subtitle && (
                        <div className="text-xs text-slate-500">
                          {mod.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    {editMode && (
                      <>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveModule(modIndex, -1);
                          }}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Subir sección"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveModule(modIndex, 1);
                          }}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Bajar sección"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingModuleId(mod.id);
                            setModuleTitleDraft(mod.title);
                            setModuleSubtitleDraft(mod.subtitle || "");
                          }}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Cambiar nombre del módulo"
                        >
                          <Pencil className="h-3 w-3" />
                        </span>
                      </>
                    )}
                    {isLocked ? (
                      <Lock className="h-4 w-4" />
                    ) : isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                </button>

                {editingModuleId === mod.id && (
                  <div className="space-y-2 border-t border-[#E2E8F0] bg-indigo-50/50 p-3">
                    <input
                      type="text"
                      value={moduleTitleDraft}
                      onChange={(e) => setModuleTitleDraft(e.target.value)}
                      placeholder="Nombre del módulo"
                      className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs focus:border-[#4F46E5] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={moduleSubtitleDraft}
                      onChange={(e) => setModuleSubtitleDraft(e.target.value)}
                      placeholder="Subtítulo (opcional)"
                      className="w-full rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs focus:border-[#4F46E5] focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingModuleId(null)}
                        className="rounded px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-200"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveModuleName(mod.id)}
                        className="inline-flex items-center gap-1 rounded bg-[#4F46E5] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-indigo-700"
                      >
                        <Check className="h-3 w-3" />
                        Guardar
                      </button>
                    </div>
                  </div>
                )}

                {isOpen && (
                  <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]/60 p-1.5">
                    <div className="space-y-1">
                      {mod.lessons.map((lesson, lessonIdx) => {
                        const isActive = lesson.id === activeLessonId;
                        const isCompleted = completedLessonIds.includes(
                          lesson.id
                        );
                        const shortTitle = `TEMA ${String(lessonIdx + 1).padStart(2, "0")}`;

                        return (
                          <div
                            key={lesson.id}
                            draggable={editMode}
                            onDragStart={() =>
                              editMode && setDraggedLessonId(lesson.id)
                            }
                            onDragOver={(e) => editMode && e.preventDefault()}
                            onDrop={() =>
                              editMode &&
                              handleDropLesson(mod.lessons, lesson.id)
                            }
                            className={cn(
                              "rounded-lg transition-all",
                              isActive
                                ? "bg-indigo-50/90 ring-1 ring-indigo-200"
                                : "hover:bg-white"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectLesson(lesson);
                                onCloseMobile();
                              }}
                              className="flex w-full items-start justify-between gap-2 px-2.5 py-2.5 text-left"
                            >
                              <div className="flex items-start gap-2.5">
                                <div className="mt-0.5">
                                  {editMode ? (
                                    <GripVertical className="h-4 w-4 cursor-grab text-slate-400" />
                                  ) : (
                                    getLessonIcon(lesson.type, isActive)
                                  )}
                                </div>
                                <div>
                                  <div
                                    className={cn(
                                      "text-xs font-semibold",
                                      isActive
                                        ? "text-[#4F46E5]"
                                        : "text-slate-800"
                                    )}
                                  >
                                    {shortTitle}
                                  </div>
                                  {isActive && (
                                    <div className="mt-1 text-[11px] font-medium text-[#4F46E5]">
                                      Reproduciendo ahora
                                    </div>
                                  )}
                                </div>
                              </div>

                              {isCompleted && !isActive && !editMode && (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                              )}
                            </button>

                            {editMode && (
                              <div className="flex items-center justify-between gap-1 border-t border-slate-100 px-2.5 py-1.5">
                                <select
                                  value={lesson.module_id}
                                  onChange={(e) =>
                                    handleMoveLessonToModule(
                                      lesson.id,
                                      e.target.value
                                    )
                                  }
                                  className="max-w-[145px] truncate rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 text-[10px] text-slate-700"
                                  title="Mover a otra sección"
                                >
                                  {modules.map((m) => (
                                    <option key={m.id} value={m.id}>
                                      {m.title}
                                    </option>
                                  ))}
                                </select>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingLessonId(lesson.id);
                                      setLessonTitleDraft(lesson.title);
                                    }}
                                    className="rounded border border-[#E2E8F0] bg-white p-0.5 text-slate-600 hover:bg-slate-100"
                                    title="Cambiar nombre de lección"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMoveLesson(mod.lessons, lessonIdx, -1)
                                    }
                                    disabled={lessonIdx === 0}
                                    className="rounded border border-[#E2E8F0] bg-white p-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                    title="Subir"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMoveLesson(mod.lessons, lessonIdx, 1)
                                    }
                                    disabled={
                                      lessonIdx === mod.lessons.length - 1
                                    }
                                    className="rounded border border-[#E2E8F0] bg-white p-0.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                    title="Bajar"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            )}
                            {editMode && editingLessonId === lesson.id && (
                              <div className="flex items-center gap-1 border-t border-slate-100 bg-indigo-50/40 px-2.5 py-1.5">
                                <input
                                  type="text"
                                  value={lessonTitleDraft}
                                  onChange={(e) =>
                                    setLessonTitleDraft(e.target.value)
                                  }
                                  className="w-full rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] focus:border-[#4F46E5] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveLessonName(lesson.id)}
                                  className="rounded bg-[#4F46E5] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-indigo-700"
                                >
                                  OK
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="hidden w-80 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Sidebar Móvil (Drawer) */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] border-r border-[#E2E8F0] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
