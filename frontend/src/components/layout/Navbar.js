"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FolderGit2, LayoutDashboard, LogOut, Map, Menu, Target, UserRound, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import { initials } from "@/lib/format";

const privateLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: UserRound },
  { href: "/skill-gap", label: "Skill Gap", icon: Target },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
];

// Login and register pages have their own full-screen layout.
const HIDDEN_ON = ["/login", "/register"];

// Brushed-metal toolbar with pressed-in tabs for the active page.
export default function Navbar() {
  const { user, loading, logout, connectionError } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (HIDDEN_ON.includes(pathname)) return null;

  const handleLogout = () => {
    setOpen(false);
    logout();
    router.push("/login");
  };

  // whitespace-nowrap: "Skill Gap" used to wrap onto two lines on tablets.
  const linkClass = (href) =>
    `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      pathname === href ? "skeu-tab-active" : "skeu-emboss text-[#4a4555] hover:text-[#2a2733]"
    }`;

  return (
    <header className="skeu-metal sticky top-0 z-40">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href={user ? "/dashboard" : "/"} />

        {!loading && user && (
          <div className="hidden items-center gap-1 rounded-xl p-1 lg:flex">
            {privateLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={linkClass(href)}
                aria-current={pathname === href ? "page" : undefined}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* No "Log in" buttons while the saved login cannot be checked (BUG-08): the student is still logged in */}
        {!loading && !(connectionError && !user) && (
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <div className="hidden items-center gap-3 lg:flex">
                  <span className="skeu-appicon grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white"
                    title={user.email}>
                    <span className="skeu-engrave relative z-10">{initials(user.name)}</span>
                  </span>
                  <Button variant="secondary" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Logout
                  </Button>
                </div>
                <Button variant="secondary" size="icon" className="lg:hidden"
                  onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
                  aria-controls="mobile-menu">
                  {open ? <X className="h-5 w-5 shrink-0" aria-hidden="true" /> : <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />}
                </Button>
              </>
            ) : (
              <>
                <Button href="/login" variant="ghost" size="sm">Log in</Button>
                <Button href="/register" size="sm">Get started</Button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Mobile menu */}
      {/* Mobile and tablet menu (below 1024 px) */}
      {open && user && (
        <div id="mobile-menu" className="border-t border-[#b9b4aa] px-4 py-3 lg:hidden">
          <p className="skeu-emboss truncate px-3 pb-2 text-xs font-semibold text-[#6b6476]">Signed in as {user.name}</p>
          <div className="grid gap-1 sm:grid-cols-2">
            {privateLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={`${linkClass(href)} min-h-11`} onClick={() => setOpen(false)}
                aria-current={pathname === href ? "page" : undefined}>
                <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              </Link>
            ))}
          </div>
          <button onClick={handleLogout}
            className="skeu-emboss mt-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#b2302a]">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Logout
          </button>
        </div>
      )}
    </header>
  );
}
