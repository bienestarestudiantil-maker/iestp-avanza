-- ============================================================================
-- EducaLMS - Instituto Avanza
-- Esquema de Base de Datos, Políticas RLS, Storage y Datos de Prueba (Seed)
-- ============================================================================

-- Habilitar extensión UUID si no está activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. TABLAS PRINCIPALES
-- ============================================================================

-- Perfiles de usuario (vinculado a auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL DEFAULT 'Estudiante',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cursos
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  thumbnail_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Módulos de cada curso
CREATE TABLE IF NOT EXISTS public.modules (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  order_index INTEGER NOT NULL DEFAULT 0
);

-- Lecciones de cada módulo
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'video' CHECK (type IN ('video', 'pdf', 'text')),
  iframe_url TEXT,
  content_markdown TEXT,
  pdf_url TEXT,
  pdf_name TEXT,
  pdf_size TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  UNIQUE(module_id, slug)
);

-- Progreso del usuario por lección
CREATE TABLE IF NOT EXISTS public.user_progress (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, lesson_id)
);

-- ============================================================================
-- 2. TRIGGER AUTOMÁTICO PARA CREAR PERFIL AL REGISTRARSE
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url',
    'student'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 3. POLÍTICAS DE SEGURIDAD (ROW LEVEL SECURITY - RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Función auxiliar para verificar si el usuario actual es administrador
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Políticas para profiles
CREATE POLICY "Los perfiles son visibles para usuarios autenticados"
  ON public.profiles FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Políticas para courses
CREATE POLICY "Cualquiera puede ver cursos publicados"
  ON public.courses FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Solo administradores pueden crear cursos"
  ON public.courses FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Solo administradores pueden actualizar cursos"
  ON public.courses FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Solo administradores pueden eliminar cursos"
  ON public.courses FOR DELETE
  USING (public.is_admin());

-- Políticas para modules
CREATE POLICY "Cualquiera puede ver módulos de cursos publicados"
  ON public.modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.courses
      WHERE courses.id = modules.course_id
        AND (courses.is_published = true OR public.is_admin())
    )
  );

CREATE POLICY "Solo administradores pueden gestionar módulos"
  ON public.modules FOR ALL
  USING (public.is_admin());

-- Políticas para lessons
CREATE POLICY "Cualquiera puede ver lecciones de cursos publicados"
  ON public.lessons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.modules
      JOIN public.courses ON courses.id = modules.course_id
      WHERE modules.id = lessons.module_id
        AND (courses.is_published = true OR public.is_admin())
    )
  );

CREATE POLICY "Solo administradores pueden gestionar lecciones"
  ON public.lessons FOR ALL
  USING (public.is_admin());

-- Políticas para user_progress
CREATE POLICY "Los usuarios ven su propio progreso"
  ON public.user_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios insertan su propio progreso"
  ON public.user_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios actualizan su propio progreso"
  ON public.user_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================================================
-- 4. STORAGE BUCKET PARA ARCHIVOS PDF
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('course-materials', 'course-materials', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Acceso público de lectura a materiales del curso"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'course-materials');

CREATE POLICY "Solo administradores pueden subir materiales"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'course-materials' AND public.is_admin());

CREATE POLICY "Solo administradores pueden eliminar materiales"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'course-materials' AND public.is_admin());

-- ============================================================================
-- 5. DATOS DE PRUEBA (SEED DATA) - INSTITUTO AVANZA
-- ============================================================================

DO $$
DECLARE
  v_course_id UUID := '11111111-1111-1111-1111-111111111111';
  v_mod1_id   UUID := '22222222-2222-2222-2222-222222222201';
  v_mod2_id   UUID := '22222222-2222-2222-2222-222222222202';
  v_mod3_id   UUID := '22222222-2222-2222-2222-222222222203';
BEGIN
  -- Curso principal
  INSERT INTO public.courses (id, title, slug, description, thumbnail_url, is_published)
  VALUES (
    v_course_id,
    'Desarrollo Web Full Stack',
    'desarrollo-web-full-stack',
    'Domina el desarrollo moderno de aplicaciones web con Next.js, TypeScript, Tailwind CSS y Supabase desde cero hasta producción en el Instituto Avanza.',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
    true
  ) ON CONFLICT (slug) DO NOTHING;

  -- Módulos
  INSERT INTO public.modules (id, course_id, title, subtitle, order_index)
  VALUES
    (v_mod1_id, v_course_id, 'Módulo 1', 'Fundamentos de la Web', 1),
    (v_mod2_id, v_course_id, 'Módulo 2', 'Arquitectura y Base de Datos', 2),
    (v_mod3_id, v_course_id, 'Módulo 3', 'API y Autenticación', 3)
  ON CONFLICT (id) DO NOTHING;

  -- Lecciones del Módulo 1
  INSERT INTO public.lessons (module_id, title, slug, type, iframe_url, content_markdown, order_index)
  VALUES
    (
      v_mod1_id,
      'Lección 1.1: Introducción al Desarrollo Moderno',
      'introduccion-al-desarrollo-moderno',
      'video',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
      E'### Bienvenido al curso\n\nEn esta primera lección exploraremos el ecosistema actual del desarrollo web y cómo Next.js simplifica la creación de aplicaciones rápidas y escalables.',
      1
    ),
    (
      v_mod1_id,
      'Lección 1.2: Configuración del Entorno',
      'configuracion-del-entorno',
      'text',
      NULL,
      E'### Herramientas necesarias\n\n1. Node.js 18 o superior.\n2. Editor de código (VS Code).\n3. Cuenta gratuita en GitHub y Vercel.',
      2
    )
  ON CONFLICT (module_id, slug) DO NOTHING;

  -- Lecciones del Módulo 2
  INSERT INTO public.lessons (module_id, title, slug, type, iframe_url, content_markdown, pdf_url, pdf_name, pdf_size, order_index)
  VALUES
    (
      v_mod2_id,
      'Lección 2.1: Introducción a PostgreSQL',
      'introduccion-a-postgresql',
      'video',
      'https://www.youtube.com/embed/qw--VYLpxG4',
      E'### Bases de Datos Relacionales\n\nAprende los conceptos fundamentales de PostgreSQL: tablas, claves primarias, claves foráneas y consultas SQL eficientes.',
      NULL, NULL, NULL, 1
    ),
    (
      v_mod2_id,
      'Lección 2.2: Configuración de Supabase y Base de Datos',
      'configuracion-de-supabase',
      'video',
      'https://www.youtube.com/embed/7uB-Eh9dI8c',
      E'### Notas de la lección\n\n1. Creación del proyecto en el panel de Supabase.\n2. Configuración de variables de entorno (`.env.local`).\n3. Inicialización del cliente de Supabase en Next.js.\n4. Sincronización de tablas y políticas de seguridad (RLS).',
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      'Material de lectura.pdf',
      'Guía de referencia rápida • 2.4 MB',
      2
    ),
    (
      v_mod2_id,
      'Lección 2.3: Modelado de Datos y Relaciones',
      'modelado-de-datos-y-relaciones',
      'pdf',
      NULL,
      E'### Diagramas Entidad-Relación\n\nRevisa el documento adjunto para conocer las mejores prácticas al diseñar relaciones uno-a-muchos y muchos-a-muchos.',
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      'Guia_Modelado_Datos.pdf',
      'Documento técnico • 1.8 MB',
      3
    ),
    (
      v_mod2_id,
      'Lección 2.4: Lectura de Buenas Prácticas',
      'lectura-de-buenas-practicas',
      'text',
      NULL,
      E'### Buenas prácticas en SQL y RLS\n\n- Activa siempre **Row Level Security (RLS)** en todas las tablas públicas.\n- Utiliza índices en columnas frecuentemente consultadas como `slug` o `user_id`.\n- Evita exponer claves privadas (`service_role`) en el cliente.',
      NULL, NULL, NULL, 4
    )
  ON CONFLICT (module_id, slug) DO NOTHING;

  -- Lecciones del Módulo 3
  INSERT INTO public.lessons (module_id, title, slug, type, iframe_url, content_markdown, order_index)
  VALUES
    (
      v_mod3_id,
      'Lección 3.1: Rutas y Middleware',
      'rutas-y-middleware',
      'video',
      'https://www.youtube.com/embed/1WmNXEVia8I',
      E'### Protección de Rutas en Next.js\n\nImplementa middleware para verificar la sesión del usuario antes de renderizar páginas protegidas.',
      1
    )
  ON CONFLICT (module_id, slug) DO NOTHING;
END $$;
