export type UserRole = "student" | "admin";
export type LessonType = "video" | "pdf" | "text";

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  is_published: boolean;
  created_at: string;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  subtitle: string | null;
  order_index: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  slug: string;
  type: LessonType;
  iframe_url: string | null;
  content_markdown: string | null;
  pdf_url: string | null;
  pdf_name: string | null;
  pdf_size: string | null;
  order_index: number;
  is_gradable?: boolean;
  grading_category?: string | null;
  opens_at?: string | null;
  closes_at?: string | null;
}

export interface GradingScheme {
  id: string;
  course_id: string;
  name: string;
  weight_percent: number;
  criteria: string | null;
  order_index: number;
}

export interface UserProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  completed_at: string | null;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  unlocked_module_max: number;
  created_at: string;
}

export interface ModuleWithLessons extends Module {
  lessons: Lesson[];
}

export interface CourseWithModules extends Course {
  modules: ModuleWithLessons[];
}
