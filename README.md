# EducaLMS — Instituto Avanza

Plataforma LMS (Learning Management System) gratuita, moderna y minimalista en español, construida con **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** y **Supabase**.

## Características principales
- **Reproductor de Cursos (`/cursos/[slug]`):** Barra lateral con temario en acordeón, barra de progreso en tiempo real, reproductor `iframe` responsivo 16:9, pestañas (`Contenido`, `Recursos`, `Notas`, `Preguntas`) y descarga directa de PDFs.
- **Mis Cursos (`/cursos`):** Cuadrícula de cursos disponibles.
- **Autenticación (`/login`):** Registro e inicio de sesión con Supabase Auth (Email/Password).
- **Panel de Administración (`/admin`):** Creación de cursos, módulos, lecciones y subida de PDFs a Supabase Storage.

---

## 1. Configuración de Supabase
1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor** en el panel de Supabase, pega el contenido de `supabase/schema.sql` y ejecútalo. Esto creará las tablas, políticas RLS, el bucket `course-materials` y los datos de prueba.
3. Copia tus credenciales desde **Project Settings > API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Ejecución local
```bash
# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.local.example .env.local

# Iniciar servidor de desarrollo
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 3. Despliegue en GitHub y Vercel
1. Sube este repositorio a **GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Inicializar EducaLMS - Instituto Avanza"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/educalms-instituto-avanza.git
   git push -u origin main
   ```
2. Entra a [vercel.com](https://vercel.com), haz clic en **Add New Project** e importa tu repositorio de GitHub.
3. En **Environment Variables**, agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Haz clic en **Deploy**.
