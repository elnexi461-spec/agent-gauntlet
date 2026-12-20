import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

const LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Blog", to: "/blog" },
  { label: "FAQ", to: "/faq" },
];

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="border-b border-white/[0.06]">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          aria-label="EL-VERIFY home"
          className="group flex items-center gap-[7px]"
        >
          <span className="text-[15px] font-semibold uppercase italic leading-none tracking-[0.16em] text-white transition-colors duration-300 group-hover:text-white/85">
            EL
          </span>
          <span className="h-[2px] w-3 rounded-full bg-white transition-all duration-300 group-hover:w-4" />
          <span className="text-[15px] font-semibold uppercase italic leading-none tracking-[0.16em] text-white transition-colors duration-300 group-hover:text-white/85">
            VERIFY
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`relative py-1 text-[13px] transition-colors ${
                isActive(pathname, l.to) ? "text-white" : "text-white/45 hover:text-white/80"
              }`}
            >
              {l.label}
              {isActive(pathname, l.to) && (
                <span className="absolute inset-x-0 -bottom-0.5 h-px bg-white" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/test"
            className="hidden rounded-full bg-white px-5 py-[7px] text-[12.5px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97] sm:inline-flex"
          >
            Test your agent
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition duration-200 hover:text-white active:scale-95 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/[0.06] md:hidden">
          <nav className="mx-auto flex w-full max-w-6xl flex-col px-5 py-1 sm:px-8">
            {[...LINKS, { label: "Test your agent", to: "/test" }].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={`border-b border-white/[0.06] py-3 text-[13.5px] transition-colors last:border-0 ${
                  isActive(pathname, l.to) ? "text-white" : "text-white/55 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}