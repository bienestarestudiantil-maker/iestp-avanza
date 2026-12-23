import { Navbar } from "@/components/layout/Navbar";
import { CourseCardGrid } from "@/components/course/CourseCardGrid";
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
        .order("title", { ascending: true });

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

        <CourseCardGrid initialCourses={courses} isAdmin={isAdmin} />
      </main>
    </div>
  );
}
