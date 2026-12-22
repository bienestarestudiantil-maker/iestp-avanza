-- ============================================================================
-- EducaLMS - Instituto Avanza
-- Tabla de Inscripciones y Control de Cuotas (enrollments)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  unlocked_module_max INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Los usuarios ven sus propias inscripciones"
  ON public.enrollments FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Solo administradores pueden gestionar inscripciones"
  ON public.enrollments FOR ALL
  USING (public.is_admin());
