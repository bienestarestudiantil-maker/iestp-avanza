"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Course } from "@/types/database";

interface CourseCardGridProps {
  initialCourses: Course[];
  isAdmin: boolean;
}

function getDefaultThumbnail(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("miner") || t.includes("metalurg") || t.includes("geoqu")) {
    return "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("seguridad") || t.includes("epp") || t.includes("protecci") || t.includes("riesgo") || t.includes("incendio") || t.includes("ohsas") || t.includes("emergencia")) {
    return "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("electric")) {
    return "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("log") || t.includes("transporte") || t.includes("admin")) {
    return "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("finanza") || t.includes("proyecto") || t.includes("evaluaci")) {
    return "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("salud") || t.includes("higiene") || t.includes("ergonom")) {
    return "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80";
  }
  if (t.includes("topograf")) {
    return "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80";
  }
  return "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80";
}

export function CourseCardGrid({
  initialCourses,
  isAdmin,
}: CourseCardGridProps) {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const handleUploadThumbnail = async (course: Course, file: File) => {
    setUploadingId(course.id);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `portadas/${course.slug}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("course-materials")
        .upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("course-materials")
        .getPublicUrl(filePath);

      const newUrl = publicUrlData.publicUrl;

      const { error: updateError } = await supabase
        .from("courses")
        .update({ thumbnail_url: newUrl })
        .eq("id", course.id);
      if (updateError) throw updateError;

      setCourses((prev) =>
        prev.map((c) =>
          c.id === course.id ? { ...c, thumbnail_url: newUrl } : c
        )
      );
    } catch (err) {
      console.error("Error subiendo portada:", err);
      alert("No se pudo subir la portada. Verifica tus permisos.");
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => {
        const imageUrl =
          course.thumbnail_url || getDefaultThumbnail(course.title);
        const isUploading = uploadingId === course.id;

        return (
          <div
            key={course.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xs transition-all hover:shadow-md"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
              <img
                src={imageUrl}
                alt={course.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

              {isAdmin && (
                <label className="absolute right-2.5 bottom-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-[#4F46E5]">
                  {isUploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                  {isUploading ? "Subiendo..." : "Cambiar portada"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isUploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadThumbnail(course, file);
                    }}
                  />
                </label>
              )}
            </div>

            <div className="flex flex-1 flex-col p-5">
              <span className="inline-block w-fit rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                Instituto Avanza
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                {course.title}
              </h2>
              <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500">
                {course.description ||
                  "Curso práctico paso a paso con material descargable."}
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Progreso</span>
                  <span className="font-semibold text-slate-700">
                    Disponible
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-2/3 rounded-full bg-[#4F46E5]" />
                </div>
              </div>

              <Link
                href={`/cursos/${course.slug}`}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                Entrar al curso
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
