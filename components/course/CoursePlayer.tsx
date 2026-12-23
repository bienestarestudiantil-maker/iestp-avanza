"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CourseWithModules, Lesson } from "@/types/database";
import { CourseSidebar } from "./CourseSidebar";
import { LessonContent } from "./LessonContent";
import { LessonNavigation } from "./LessonNavigation";

interface CoursePlayerProps {
  course: CourseWithModules;
  initialCompletedIds: string[];
  userId?: string | null;
  unlockedModuleMax?: number;
  isAdmin?: boolean;
}

export function CoursePlayer({
  course,
  initialCompletedIds,
  userId,
  unlockedModuleMax = 999,
  isAdmin = false,
}: CoursePlayerProps) {
  // Lista plana de todas las lecciones en orden
  const allLessons = useMemo(
    () =>
      course.modules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({
          ...lesson,
          moduleTitle: mod.title,
        }))
      ),
    [course.modules]
  );

  // Por defecto abrimos la Lección 2.2 si existe (como en el diseño), o la primera
  const defaultLesson =
    allLessons.find((l) => l.slug === "configuracion-de-supabase") ??
    allLessons[0];

  const [activeLesson, setActiveLesson] = useState<Lesson>(defaultLesson);
  const [completedIds, setCompletedIds] =
    useState<string[]>(initialCompletedIds);
  const [isSaving, setIsSaving] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const currentModule = course.modules.find((m) =>
    m.lessons.some((l) => l.id === activeLesson?.id)
  );

  const handlePrevious = () => {
    if (activeIndex > 0) {
      setActiveLesson(allLessons[activeIndex - 1]);
    }
  };

  const handleCompleteAndContinue = async () => {
    if (!activeLesson) return;

    // Actualización optimista del progreso
    if (!completedIds.includes(activeLesson.id)) {
      setCompletedIds((prev) => [...prev, activeLesson.id]);
    }

    // Guardar en Supabase si hay sesión activa
    if (userId && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      try {
        setIsSaving(true);
        const supabase = createClient();
        await supabase.from("user_progress").upsert(
          {
            user_id: userId,
            lesson_id: activeLesson.id,
            completed: true,
            completed_at: new Date().toISOString(),
          },
          { onConflict: "user_id,lesson_id" }
        );
      } catch (error) {
        console.error("Error al guardar progreso:", error);
      } finally {
        setIsSaving(false);
      }
    }

    // Avanzar a la siguiente lección
    if (activeIndex < allLessons.length - 1) {
      setActiveLesson(allLessons[activeIndex + 1]);
    }
  };

  if (!activeLesson) {
    return (
      <div className="p-8 text-center text-slate-500">
        Este curso aún no tiene lecciones publicadas.
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px] bg-white">
      {/* Barra Lateral Izquierda (Temario) */}
      <CourseSidebar
        courseId={course.id}
        courseTitle={course.title}
        modules={course.modules}
        activeLessonId={activeLesson.id}
        completedLessonIds={completedIds}
        unlockedModuleMax={unlockedModuleMax}
        isAdmin={isAdmin}
        onSelectLesson={(lesson) => setActiveLesson(lesson)}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Área Principal de Contenido */}
      <main className="flex-1 bg-[#F8FAFC] px-4 py-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-4xl">
          {/* Botón móvil + Breadcrumbs */}
          <div className="mb-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
              Temario
            </button>

            <nav
              aria-label="Ruta de navegación"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
            >
              <Link href="/cursos" className="hover:text-[#4F46E5]">
                Mis Cursos
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="max-w-[150px] truncate hover:text-slate-700">
                {course.title}
              </span>
              {currentModule && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  <span>{currentModule.title}</span>
                </>
              )}
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-800">
                {activeLesson.title.split(":")[0]}:{" "}
                {activeLesson.title.split(":")[1]?.trim() || ""}
              </span>
            </nav>
          </div>

          {/* Reproductor, Título, Pestañas y PDF */}
          <LessonContent lesson={activeLesson} />

          {/* Navegación Inferior */}
          <LessonNavigation
            hasPrevious={activeIndex > 0}
            hasNext={activeIndex < allLessons.length - 1}
            isSaving={isSaving}
            onPrevious={handlePrevious}
            onCompleteAndContinue={handleCompleteAndContinue}
          />
        </div>
      </main>
    </div>
  );
}
