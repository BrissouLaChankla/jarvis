"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "./actions";

const LINKS = [
  { href: "/", label: "Matin" },
  { href: "/seo", label: "SEO" },
  { href: "/notes", label: "Notes" },
  { href: "/todos", label: "Tâches" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="top">
      <div className="brand">Admin</div>
      <nav className="nav">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
        <form action={logoutAction}>
          <button className="ghost" type="submit">
            Sortir
          </button>
        </form>
      </nav>
    </header>
  );
}
