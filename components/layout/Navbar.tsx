"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, GraduationCap, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface NavbarProps {
  userName?: string;
  avatarUrl?: string | null;
  isAdmin?: boolean;
}

export function Navbar({
  userName: initialUserName,
  avatarUrl: initialAvatarUrl,
  isAdmin = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [userName, setUserName] = useState(initialUserName || "Usuario");
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(
    initialAvatarUrl
  );

  useEffect(() => {
    if (initialUserName) {
      setUserName(initialUserName);
      setAvatarUrl(initialAvatarUrl);
      return;
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;

    const loadUser = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", user.id)
          .single();

        const resolvedName =
          profile?.full_name ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "Usuario";

        const resolvedAvatar =
          profile?.avatar_url ||
          user.user_metadata?.avatar_url ||
          user.user_metadata?.picture ||
          null;

        setUserName(resolvedName);
        setAvatarUrl(resolvedAvatar);
      } catch {
        // Ignorar si no hay sesión
      }
    };

    loadUser();
  }, [initialUserName, initialAvatarUrl]);

  const navLinks = [
    { href: "/cursos", label: "Mis Cursos" },
    { href: "/admin", label: "Panel", adminOnly: false },
    { href: "/cursos/desarrollo-web-full-stack", label: "Comunidad" },
    { href: "/login", label: "Perfil" },
  ];

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
        {/* Izquierda: Logo + Enlaces */}
        <div className="flex items-center gap-8">
          <Link href="/cursos" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              EducaLMS
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => {
              if (link.adminOnly && !isAdmin) return null;
              const isActive =
                pathname === link.href ||
                (link.href === "/cursos" && pathname.startsWith("/cursos"));
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-[#4F46E5]",
                    isActive ? "text-slate-900" : "text-slate-500"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Derecha: Búsqueda, Notificaciones y Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Buscar lecciones..."
              className="h-9 w-56 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] pr-4 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#4F46E5] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            aria-label="Notificaciones"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
          </button>

          <Link
            href="/login"
            className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-slate-100"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={userName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-[#4F46E5]">
                {initials}
              </div>
            )}
            <span className="hidden text-sm font-medium text-slate-700 sm:inline-block">
              {userName}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
