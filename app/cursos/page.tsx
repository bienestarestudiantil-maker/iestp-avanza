import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/types/database";

export default async function MyCoursesPage() {
  let courses: Course[] = [];
  let userName: string | undefined = undefined;
  let avatarUrl: string | null = null;
  let isAdmin = false;

  const hasSupabaseEnv =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (hasSupabaseEnv) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, role")
          .eq("id", user.id)
          .single();

        if (profile) {
          userName = profile.full_name;
          avatarUrl = profile.avatar_url;
          isAdmin = profile.role === "admin";
        } else {
          userName =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split("@")[0];
          avatarUrl =
            user.user_metadata?.avatar_url ||
            user.user_metadata?.picture ||
            null;
        }
      }

      const { data: coursesData } = await supabase
        .from("courses")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false });

      if (coursesData && coursesData.length > 0) {
        courses = coursesData;
      }
    } catch (error) {
      console.error("Error cargando cursos:", error);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar userName={userName} avatarUrl={avatarUrl} isAdmin={isAdmin} />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Mis Cursos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Continúa tu aprendizaje en el Instituto Avanza. Todos los cursos
              son 100% gratuitos.
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xs transition-all hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-300">
                    <BookOpen className="h-12 w-12" />
                  </div>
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
          ))}
        </div>
      </main>
    </div>
  );
}
