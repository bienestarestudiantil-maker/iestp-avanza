"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  FolderPlus,
  GripVertical,
  Loader2,
  Lock,
  PlusCircle,
  UploadCloud,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { createClient } from "@/lib/supabase/client";
import type { Course, Lesson, LessonType, Module } from "@/types/database";

export default function AdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [organizerCourseId, setOrganizerCourseId] = useState("");
  const [draggedLessonId, setDraggedLessonId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Formulario de Curso
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseThumb, setCourseThumb] = useState("");
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);

  // Formulario de Módulo
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleSubtitle, setModuleSubtitle] = useState("");

  // Formulario de Lección
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState<LessonType>("video");
  const [iframeUrl, setIframeUrl] = useState("");
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isGradable, setIsGradable] = useState(false);
  const [gradingCategory, setGradingCategory] = useState("PRÁCTICA CALIFICADA 1");
  const [opensAt, setOpensAt] = useState("");
  const [closesAt, setClosesAt] = useState("");

  const loadData = async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setAuthChecked(true);
      return;
    }
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsAuthorized(false);
        setAuthChecked(true);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        setIsAuthorized(false);
        setAuthChecked(true);
        return;
      }

      setIsAuthorized(true);
      setAuthChecked(true);

      const { data: coursesData } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (coursesData) {
        setCourses(coursesData);
        const params = new URLSearchParams(window.location.search);
        const urlCourseId = params.get("courseId");
        const initialCourseId =
          urlCourseId && coursesData.some((c) => c.id === urlCourseId)
            ? urlCourseId
            : coursesData[0]?.id || "";

        if (initialCourseId && !selectedCourseId) {
          setSelectedCourseId(initialCourseId);
        }
        if (initialCourseId && !organizerCourseId) {
          setOrganizerCourseId(initialCourseId);
        }
      }

      const { data: modulesData } = await supabase
        .from("modules")
        .select("*")
        .order("order_index", { ascending: true });
      if (modulesData) {
        setModules(modulesData);
        if (modulesData.length > 0 && !selectedModuleId) {
          setSelectedModuleId(modulesData[0].id);
        }
      }

      const { data: lessonsData } = await supabase
        .from("lessons")
        .select("*")
        .order("order_index", { ascending: true });
      if (lessonsData) {
        setLessons(lessonsData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleSelectThumb = (file: File | null) => {
    setThumbFile(file);
    if (file) {
      setThumbPreview(URL.createObjectURL(file));
    } else {
      setThumbPreview(null);
    }
  };

  const handlePasteThumb = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          handleSelectThumb(
            new File([file], `portada-${Date.now()}.png`, { type: file.type })
          );
          e.preventDefault();
          break;
        }
      }
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const supabase = createClient();
      let finalThumbUrl = courseThumb || null;

      if (thumbFile) {
        const filePath = `portadas/${Date.now()}-${thumbFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("course-materials")
          .upload(filePath, thumbFile);
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("course-materials")
          .getPublicUrl(filePath);
        finalThumbUrl = publicUrlData.publicUrl;
      }

      const { error } = await supabase.from("courses").insert({
        title: courseTitle,
        slug: courseSlug || slugify(courseTitle),
        description: courseDesc,
        thumbnail_url: finalThumbUrl,
        is_published: true,
      });
      if (error) throw error;
      setStatusMsg("Curso creado correctamente.");
      setCourseTitle("");
      setCourseSlug("");
      setCourseDesc("");
      setCourseThumb("");
      setThumbFile(null);
      setThumbPreview(null);
      await loadData();
    } catch (err: unknown) {
      setStatusMsg(
        err instanceof Error ? err.message : "Error al crear curso."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("modules").insert({
        course_id: selectedCourseId,
        title: moduleTitle,
        subtitle: moduleSubtitle || null,
        order_index: modules.length + 1,
      });
      if (error) throw error;
      setStatusMsg("Módulo creado correctamente.");
      setModuleTitle("");
      setModuleSubtitle("");
      await loadData();
    } catch (err: unknown) {
      setStatusMsg(
        err instanceof Error ? err.message : "Error al crear módulo."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const supabase = createClient();
      let pdfUrl: string | null = null;
      let pdfName: string | null = null;
      let pdfSize: string | null = null;

      // Subir PDF a Supabase Storage si se seleccionó uno
      if (pdfFile) {
        const filePath = `lecciones/${Date.now()}-${pdfFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("course-materials")
          .upload(filePath, pdfFile);
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("course-materials")
          .getPublicUrl(filePath);

        pdfUrl = publicUrlData.publicUrl;
        pdfName = pdfFile.name;
        const sizeMb = (pdfFile.size / (1024 * 1024)).toFixed(1);
        pdfSize = `Material descargable • ${sizeMb} MB`;
      }

      const { error } = await supabase.from("lessons").insert({
        module_id: selectedModuleId,
        title: lessonTitle,
        slug: slugify(lessonTitle),
        type: lessonType,
        iframe_url: iframeUrl || null,
        content_markdown: contentMarkdown || null,
        pdf_url: pdfUrl,
        pdf_name: pdfName,
        pdf_size: pdfSize,
        order_index: 1,
        is_gradable: isGradable,
        grading_category: isGradable ? gradingCategory : null,
        opens_at: opensAt ? new Date(opensAt).toISOString() : null,
        closes_at: closesAt ? new Date(closesAt).toISOString() : null,
      });
      if (error) throw error;

      setStatusMsg("Lección creada y publicada correctamente.");
      setLessonTitle("");
      setIframeUrl("");
      setContentMarkdown("");
      setPdfFile(null);
      setIsGradable(false);
      setOpensAt("");
      setClosesAt("");
    } catch (err: unknown) {
      setStatusMsg(
        err instanceof Error ? err.message : "Error al crear lección."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMoveLesson = async (
    moduleLessons: Lesson[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= moduleLessons.length) return;
    const reordered = [...moduleLessons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const supabase = createClient();
    await Promise.all(
      reordered.map((l, idx) =>
        supabase.from("lessons").update({ order_index: idx + 1 }).eq("id", l.id)
      )
    );
    setStatusMsg("Orden de lecciones guardado.");
    await loadData();
  };

  const handleDropLesson = async (
    targetModuleId: string,
    targetLessonId: string
  ) => {
    if (!draggedLessonId || draggedLessonId === targetLessonId) return;
    const moduleLessons = lessons
      .filter((l) => l.module_id === targetModuleId)
      .sort((a, b) => a.order_index - b.order_index);

    const fromIdx = moduleLessons.findIndex((l) => l.id === draggedLessonId);
    const toIdx = moduleLessons.findIndex((l) => l.id === targetLessonId);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...moduleLessons];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    const supabase = createClient();
    await Promise.all(
      reordered.map((l, idx) =>
        supabase.from("lessons").update({ order_index: idx + 1 }).eq("id", l.id)
      )
    );
    setDraggedLessonId(null);
    setStatusMsg("Orden de lecciones actualizado.");
    await loadData();
  };

  const handleMoveLessonToModule = async (
    lessonId: string,
    newModuleId: string
  ) => {
    const supabase = createClient();
    const targetCount = lessons.filter((l) => l.module_id === newModuleId).length;
    await supabase
      .from("lessons")
      .update({ module_id: newModuleId, order_index: targetCount + 1 })
      .eq("id", lessonId);
    setStatusMsg("Lección movida de sección.");
    await loadData();
  };

  const handleMoveModule = async (
    courseModules: Module[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= courseModules.length) return;
    const reordered = [...courseModules];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const supabase = createClient();
    await Promise.all(
      reordered.map((m, idx) =>
        supabase.from("modules").update({ order_index: idx + 1 }).eq("id", m.id)
      )
    );
    setStatusMsg("Orden de secciones guardado.");
    await loadData();
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            Acceso restringido a Administradores
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Debes iniciar sesión con una cuenta de administrador del Instituto
            Avanza para gestionar cursos y subir materiales.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Ir a Iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar isAdmin />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Panel de Administración — Instituto Avanza
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Crea cursos, organiza módulos, pega URLs de video (iframe) y sube
            materiales en PDF.
          </p>
        </div>

        {statusMsg && (
          <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-[#4F46E5]">
            {statusMsg}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Crear Curso */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
              <PlusCircle className="h-5 w-5 text-[#4F46E5]" />
              Nuevo Curso
            </h2>
            <form onSubmit={handleCreateCourse} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Título del curso (ej. Desarrollo Web Full Stack)"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Slug URL (opcional, se genera automáticamente)"
                value={courseSlug}
                onChange={(e) => setCourseSlug(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
              <div
                onPaste={handlePasteThumb}
                className="rounded-lg border border-dashed border-slate-300 bg-[#F8FAFC] p-3"
              >
                <label className="block text-xs font-semibold text-slate-700">
                  Portada del curso (subir archivo o pegar con Ctrl+V)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleSelectThumb(e.target.files?.[0] || null)
                  }
                  className="mt-2 block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#4F46E5] hover:file:bg-indigo-100"
                />
                {thumbPreview && (
                  <img
                    src={thumbPreview}
                    alt="Vista previa de portada"
                    className="mt-2.5 h-28 w-full rounded-md object-cover"
                  />
                )}
                <input
                  type="url"
                  placeholder="O pega una URL de imagen externa (opcional)"
                  value={courseThumb}
                  onChange={(e) => setCourseThumb(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs focus:border-[#4F46E5] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Descripción breve del curso"
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar Curso
              </button>
            </form>
          </section>

          {/* Crear Módulo */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
              <FolderPlus className="h-5 w-5 text-[#4F46E5]" />
              Nuevo Módulo
            </h2>
            <form onSubmit={handleCreateModule} className="space-y-3.5">
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="">Selecciona un curso...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Título del módulo (ej. Módulo 4)"
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
              <input
                type="text"
                placeholder="Subtítulo (ej. Despliegue en Vercel)"
                value={moduleSubtitle}
                onChange={(e) => setModuleSubtitle(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !selectedCourseId}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                Guardar Módulo
              </button>
            </form>
          </section>
        </div>

        {/* Crear Lección + Subir PDF */}
        <section className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <UploadCloud className="h-5 w-5 text-[#4F46E5]" />
            Nueva Lección y Material PDF
          </h2>
          <form onSubmit={handleCreateLesson} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={selectedModuleId}
                onChange={(e) => setSelectedModuleId(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="">Selecciona un módulo...</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} — {m.subtitle}
                  </option>
                ))}
              </select>

              <select
                value={lessonType}
                onChange={(e) => setLessonType(e.target.value as LessonType)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
              >
                <option value="video">Tipo: Video (Iframe)</option>
                <option value="pdf">Tipo: Documento PDF</option>
                <option value="text">Tipo: Lectura de texto</option>
              </select>
            </div>

            <input
              type="text"
              required
              placeholder="Título de la lección (ej. Lección 2.2: Configuración de Supabase)"
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
            />

            <input
              type="url"
              placeholder="URL del iframe de video (ej. https://www.youtube.com/embed/...)"
              value={iframeUrl}
              onChange={(e) => setIframeUrl(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
            />

            <textarea
              rows={4}
              placeholder="Contenido o notas de la lección en Markdown..."
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
            />

            <div className="rounded-lg border border-dashed border-slate-300 bg-[#F8FAFC] p-4">
              <label className="block text-xs font-semibold text-slate-700">
                Adjuntar archivo PDF (opcional, se sube a Supabase Storage)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full text-xs text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#4F46E5] hover:file:bg-indigo-100"
              />
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGradable}
                  onChange={(e) => setIsGradable(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#4F46E5]"
                />
                ¿Es material calificable / evaluación?
              </label>

              {isGradable && (
                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Rubro del Pensum
                    </label>
                    <select
                      value={gradingCategory}
                      onChange={(e) => setGradingCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs focus:border-[#4F46E5] focus:outline-none"
                    >
                      <option value="PRÁCTICA CALIFICADA 1">PRÁCTICA CALIFICADA 1 (15%)</option>
                      <option value="PRÁCTICA CALIFICADA 2">PRÁCTICA CALIFICADA 2 (20%)</option>
                      <option value="EXAMEN PARCIAL">EXAMEN PARCIAL (30%)</option>
                      <option value="EXAMEN FINAL">EXAMEN FINAL (35%)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Fecha y hora de apertura
                    </label>
                    <input
                      type="datetime-local"
                      value={opensAt}
                      onChange={(e) => setOpensAt(e.target.value)}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Fecha y hora de cierre
                    </label>
                    <input
                      type="datetime-local"
                      value={closesAt}
                      onChange={(e) => setClosesAt(e.target.value)}
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !selectedModuleId}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Publicar Lección
            </button>
          </form>
        </section>

        {/* Organizador Visual de Secciones y Lecciones */}
        <section className="mt-6 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Organizar Secciones y Lecciones (Arrastrar o ↑ / ↓)
              </h2>
              <p className="text-xs text-slate-500">
                Arrastra las lecciones para reordenarlas o muévelas entre
                secciones (Material de Clases, Evaluaciones, Prácticas).
              </p>
            </div>
            <select
              value={organizerCourseId}
              onChange={(e) => setOrganizerCourseId(e.target.value)}
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#4F46E5] focus:outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {modules
              .filter((m) => m.course_id === organizerCourseId)
              .sort((a, b) => a.order_index - b.order_index)
              .map((mod, modIdx, courseMods) => {
                const modLessons = lessons
                  .filter((l) => l.module_id === mod.id)
                  .sort((a, b) => a.order_index - b.order_index);

                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-slate-900">
                          {mod.title}
                        </span>
                        {mod.subtitle && (
                          <span className="ml-2 text-xs text-slate-500">
                            ({mod.subtitle})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleMoveModule(courseMods, modIdx, -1)
                          }
                          disabled={modIdx === 0}
                          className="rounded border border-[#E2E8F0] bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          title="Subir sección"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleMoveModule(courseMods, modIdx, 1)
                          }
                          disabled={modIdx === courseMods.length - 1}
                          className="rounded border border-[#E2E8F0] bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          title="Bajar sección"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {modLessons.map((lesson, lIdx) => (
                        <div
                          key={lesson.id}
                          draggable
                          onDragStart={() => setDraggedLessonId(lesson.id)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleDropLesson(mod.id, lesson.id)}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs shadow-2xs"
                        >
                          <div className="flex items-center gap-2">
                            <GripVertical className="h-4 w-4 cursor-grab text-slate-400" />
                            <span className="font-medium text-slate-800">
                              {lesson.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <select
                              value={lesson.module_id}
                              onChange={(e) =>
                                handleMoveLessonToModule(
                                  lesson.id,
                                  e.target.value
                                )
                              }
                              className="rounded border border-[#E2E8F0] bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                              title="Mover a otra sección"
                            >
                              {courseMods.map((targetMod) => (
                                <option key={targetMod.id} value={targetMod.id}>
                                  {targetMod.title}
                                  {targetMod.subtitle
                                    ? ` - ${targetMod.subtitle}`
                                    : ""}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                handleMoveLesson(modLessons, lIdx, -1)
                              }
                              disabled={lIdx === 0}
                              className="rounded border border-[#E2E8F0] p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              title="Subir lección"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleMoveLesson(modLessons, lIdx, 1)
                              }
                              disabled={lIdx === modLessons.length - 1}
                              className="rounded border border-[#E2E8F0] p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                              title="Bajar lección"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {modLessons.length === 0 && (
                        <p className="text-xs text-slate-400">
                          Sin lecciones en esta sección.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </main>
    </div>
  );
}
