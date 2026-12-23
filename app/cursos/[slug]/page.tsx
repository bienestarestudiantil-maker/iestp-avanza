import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { CoursePlayer } from "@/components/course/CoursePlayer";
import { createClient } from "@/lib/supabase/server";
import type { CourseWithModules } from "@/types/database";

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;

  let course: CourseWithModules | null = null;
  let completedIds: string[] = [];
  let userId: string | null = null;
  let userName = "Usuario";
  let avatarUrl: string | null = null;
  let isAdmin = false;
  let unlockedModuleMax = 999;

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
        userId = user.id;
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, role")
          .eq("id", user.id)
          .single();

        if (profile) {
          userName = profile.full_name;
          avatarUrl = profile.avatar_url;
          isAdmin = profile.role === "admin";
        }
      }

      const { data: courseData } = await supabase
        .from("courses")
        .select(
          `
          *,
          modules (
            *,
            lessons (*)
          )
        `
        )
        .eq("slug", slug)
        .single();

      if (courseData) {
        const extractNum = (title: string) => {
          const match = title.match(/\d+/);
          return match ? parseInt(match[0], 10) : 9999;
        };

        const sortedModules = (courseData.modules || [])
          .sort((a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index)
          .map((mod: { lessons?: { title: string; order_index: number }[] }) => ({
            ...mod,
            lessons: (mod.lessons || []).sort((a, b) => {
              const numA = extractNum(a.title);
              const numB = extractNum(b.title);
              if (numA !== numB) return numA - numB;
              return a.title.localeCompare(b.title, "es", {
                numeric: true,
                sensitivity: "base",
              });
            }),
          }));

        course = {
          ...courseData,
          modules: sortedModules,
        } as CourseWithModules;

        if (user) {
          const { data: progressData } = await supabase
            .from("user_progress")
            .select("lesson_id")
            .eq("user_id", user.id)
            .eq("completed", true);

          if (progressData) {
            completedIds = progressData.map((p) => p.lesson_id);
          }

          if (!isAdmin) {
            const { data: enrollmentData } = await supabase
              .from("enrollments")
              .select("unlocked_module_max")
              .eq("user_id", user.id)
              .eq("course_id", course.id)
              .single();

            if (enrollmentData) {
              unlockedModuleMax = enrollmentData.unlocked_module_max;
            }
          }
        }
      }
    } catch (error) {
      console.error("Error cargando curso desde Supabase:", error);
    }
  }

  if (!course) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar userName={userName} avatarUrl={avatarUrl} isAdmin={isAdmin} />
      <CoursePlayer
        course={course}
        initialCompletedIds={completedIds}
        userId={userId}
        unlockedModuleMax={unlockedModuleMax}
        isAdmin={isAdmin}
      />
    </div>
  );
}
