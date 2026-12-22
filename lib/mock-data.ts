import type { CourseWithModules } from "@/types/database";

export const MOCK_COURSE: CourseWithModules = {
  id: "11111111-1111-1111-1111-111111111111",
  title: "Desarrollo Web Full Stack",
  slug: "desarrollo-web-full-stack",
  description:
    "Domina el desarrollo moderno de aplicaciones web con Next.js, TypeScript, Tailwind CSS y Supabase desde cero hasta producción en el Instituto Avanza.",
  thumbnail_url:
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  is_published: true,
  created_at: new Date().toISOString(),
  modules: [
    {
      id: "22222222-2222-2222-2222-222222222201",
      course_id: "11111111-1111-1111-1111-111111111111",
      title: "Módulo 1",
      subtitle: "Fundamentos de la Web",
      order_index: 1,
      lessons: [
        {
          id: "l-1-1",
          module_id: "22222222-2222-2222-2222-222222222201",
          title: "Lección 1.1: Introducción al Desarrollo Moderno",
          slug: "introduccion-al-desarrollo-moderno",
          type: "video",
          iframe_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          content_markdown:
            "### Bienvenido al curso\n\nEn esta primera lección exploraremos el ecosistema actual del desarrollo web y cómo Next.js simplifica la creación de aplicaciones rápidas y escalables.",
          pdf_url: null,
          pdf_name: null,
          pdf_size: null,
          order_index: 1,
        },
        {
          id: "l-1-2",
          module_id: "22222222-2222-2222-2222-222222222201",
          title: "Lección 1.2: Configuración del Entorno",
          slug: "configuracion-del-entorno",
          type: "text",
          iframe_url: null,
          content_markdown:
            "### Herramientas necesarias\n\n1. Node.js 18 o superior.\n2. Editor de código (VS Code).\n3. Cuenta gratuita en GitHub y Vercel.",
          pdf_url: null,
          pdf_name: null,
          pdf_size: null,
          order_index: 2,
        },
      ],
    },
    {
      id: "22222222-2222-2222-2222-222222222202",
      course_id: "11111111-1111-1111-1111-111111111111",
      title: "Módulo 2",
      subtitle: "Arquitectura y Base de Datos",
      order_index: 2,
      lessons: [
        {
          id: "l-2-1",
          module_id: "22222222-2222-2222-2222-222222222202",
          title: "Lección 2.1: Introducción a PostgreSQL",
          slug: "introduccion-a-postgresql",
          type: "video",
          iframe_url: "https://www.youtube.com/embed/qw--VYLpxG4",
          content_markdown:
            "### Bases de Datos Relacionales\n\nAprende los conceptos fundamentales de PostgreSQL: tablas, claves primarias, claves foráneas y consultas SQL eficientes.",
          pdf_url: null,
          pdf_name: null,
          pdf_size: null,
          order_index: 1,
        },
        {
          id: "l-2-2",
          module_id: "22222222-2222-2222-2222-222222222202",
          title: "Lección 2.2: Configuración de Supabase y Base de Datos",
          slug: "configuracion-de-supabase",
          type: "video",
          iframe_url: "https://www.youtube.com/embed/7uB-Eh9dI8c",
          content_markdown:
            "1. Creación del proyecto en el panel de Supabase.\n2. Configuración de variables de entorno (.env.local).\n3. Inicialización del cliente de Supabase en Next.js.\n4. Sincronización de tablas y políticas de seguridad (RLS).",
          pdf_url:
            "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          pdf_name: "Material de lectura.pdf",
          pdf_size: "Guía de referencia rápida • 2.4 MB",
          order_index: 2,
        },
        {
          id: "l-2-3",
          module_id: "22222222-2222-2222-2222-222222222202",
          title: "Lección 2.3: Modelado de Datos y Relaciones",
          slug: "modelado-de-datos-y-relaciones",
          type: "pdf",
          iframe_url: null,
          content_markdown:
            "### Diagramas Entidad-Relación\n\nRevisa el documento adjunto para conocer las mejores prácticas al diseñar relaciones uno-a-muchos y muchos-a-muchos.",
          pdf_url:
            "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          pdf_name: "Guia_Modelado_Datos.pdf",
          pdf_size: "Documento técnico • 1.8 MB",
          order_index: 3,
        },
        {
          id: "l-2-4",
          module_id: "22222222-2222-2222-2222-222222222202",
          title: "Lección 2.4: Lectura de Buenas Prácticas",
          slug: "lectura-de-buenas-practicas",
          type: "text",
          iframe_url: null,
          content_markdown:
            "### Buenas prácticas en SQL y RLS\n\n- Activa siempre **Row Level Security (RLS)** en todas las tablas públicas.\n- Utiliza índices en columnas frecuentemente consultadas como `slug` o `user_id`.\n- Evita exponer claves privadas (`service_role`) en el cliente.",
          pdf_url: null,
          pdf_name: null,
          pdf_size: null,
          order_index: 4,
        },
      ],
    },
    {
      id: "22222222-2222-2222-2222-222222222203",
      course_id: "11111111-1111-1111-1111-111111111111",
      title: "Módulo 3",
      subtitle: "API y Autenticación",
      order_index: 3,
      lessons: [
        {
          id: "l-3-1",
          module_id: "22222222-2222-2222-2222-222222222203",
          title: "Lección 3.1: Rutas y Middleware",
          slug: "rutas-y-middleware",
          type: "video",
          iframe_url: "https://www.youtube.com/embed/1WmNXEVia8I",
          content_markdown:
            "### Protección de Rutas en Next.js\n\nImplementa middleware para verificar la sesión del usuario antes de renderizar páginas protegidas.",
          pdf_url: null,
          pdf_name: null,
          pdf_size: null,
          order_index: 1,
        },
      ],
    },
  ],
};

export const MOCK_COMPLETED_LESSON_IDS = ["l-1-1", "l-1-2", "l-2-1"];
