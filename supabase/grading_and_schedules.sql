-- ============================================================================
-- EducaLMS - Instituto Avanza
-- Esquema de Calificación (Pensum) y Horarios de Apertura/Cierre
-- ============================================================================

-- 1. Columnas de evaluación y horario en lessons
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS is_gradable BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS grading_category TEXT,
  ADD COLUMN IF NOT EXISTS opens_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS closes_at TIMESTAMPTZ;

-- 2. Tabla de Esquema de Calificación (Pensum) por curso
CREATE TABLE IF NOT EXISTS public.grading_schemes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  weight_percent INTEGER NOT NULL DEFAULT 0,
  criteria TEXT,
  order_index INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.grading_schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede ver esquema de calificación"
  ON public.grading_schemes FOR SELECT
  USING (true);

CREATE POLICY "Solo administradores gestionan esquema de calificación"
  ON public.grading_schemes FOR ALL
  USING (public.is_admin());

-- 3. Insertar esquema por defecto (15%, 20%, 30%, 35%) en todos los cursos existentes
INSERT INTO public.grading_schemes (course_id, name, weight_percent, order_index)
SELECT c.id, s.name, s.weight_percent, s.order_index
FROM public.courses c
CROSS JOIN (
  VALUES
    ('PRÁCTICA CALIFICADA 1', 15, 1),
    ('PRÁCTICA CALIFICADA 2', 20, 2),
    ('EXAMEN PARCIAL', 30, 3),
    ('EXAMEN FINAL', 35, 4)
) AS s(name, weight_percent, order_index)
WHERE NOT EXISTS (
  SELECT 1 FROM public.grading_schemes gs WHERE gs.course_id = c.id
);
