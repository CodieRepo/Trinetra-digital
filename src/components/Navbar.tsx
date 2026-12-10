import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon } from "lucide-react";
import { Link } from "react-router-dom";
import { trackContact } from "../utils/metaPixel";

const WA_NUMBER = "918810721068";
const PHONE_NUMBER = "+91 88107 21068";
const PHONE_TEL = "tel:+918810721068";
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hi, I'm interested in Trinetra Digital Solution's services.")}`;

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Free QR Menu", href: "/free-qr-menu" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    setOpen(false);
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    const initialTheme = savedTheme || "dark";
    setTheme(initialTheme);
    if (initialTheme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const LogoMark = () => (
    <Link to="/" className="flex items-center gap-2.5 group transition-opacity duration-200 hover:opacity-90" aria-label="Trinetra Home">
      <svg viewBox="0 0 32 32" fill="none" className="h-6.5 w-6.5" xmlns="http://www.w3.org/2000/svg">
        <polygon points="16,3 3,27 29,27" stroke="var(--color-ink-1)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="16" cy="11" r="2.5" fill="var(--color-accent)" />
        <circle cx="11.5" cy="20.5" r="2" fill="var(--color-ink-1)" />
        <circle cx="20.5" cy="20.5" r="2" fill="var(--color-ink-1)" />
        <line x1="16" y1="11" x2="11.5" y2="20.5" stroke="var(--color-ink-1)" strokeWidth="1" strokeDasharray="1 1" />
        <line x1="16" y1="11" x2="20.5" y2="20.5" stroke="var(--color-ink-1)" strokeWidth="1" strokeDasharray="1 1" />
        <line x1="11.5" y1="20.5" x2="20.5" y2="20.5" stroke="var(--color-ink-1)" strokeWidth="1" strokeDasharray="1 1" />
      </svg>
      <div className="flex flex-col leading-none text-left">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-bold tracking-[0.25em] text-ink-1 font-display">TRINETRA</span>
          <span className="w-1.5 h-1.5 bg-[#00e5ff] rounded-full animate-pulse" title="AI OS Active"></span>
        </div>
        <span className="text-[8px] tracking-[0.18em] text-ink-3 mt-0.5 uppercase font-mono font-medium">Digital Solution</span>
      </div>
    </Link>
  );

  return (
    <motion.header
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-base/75 backdrop-blur-2xl border-b border-border shadow-2xl shadow-accent/5"
          : "bg-base/30 backdrop-blur-md border-b border-border/40"
      }`}
      style={{ height: "60px" }}
    >
      <nav className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-4 md:px-10">
        <LogoMark />

        {/* Desktop Nav */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-xs font-semibold tracking-wider text-ink-2 hover:text-accent transition-colors duration-150 animated-underline-link"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-5 md:flex">
          <button
            onClick={() => {
              const nextTheme = theme === "dark" ? "light" : "dark";
              setTheme(nextTheme);
              localStorage.setItem("theme", nextTheme);
              if (nextTheme === "light") {
                document.documentElement.classList.add("light");
              } else {
                document.documentElement.classList.remove("light");
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white/5 text-ink-2 hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-indigo-400" />}
          </button>
          <a
            href={PHONE_TEL}
            onClick={() => trackContact()}
            className="text-xs font-mono font-medium text-ink-2 hover:text-accent transition-colors duration-150"
          >
            <span>{PHONE_NUMBER}</span>
          </a>
          <Link
            to="/contact"
            className="btn-primary-forest text-xs font-semibold tracking-wider uppercase flex h-9 items-center justify-center rounded-lg bg-cta text-[#101415] hover:bg-cta-hover glow-hover transition-all"
          >
            Book Consultation
          </Link>
        </div>

        {/* Theme switcher and Mobile toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => {
              const nextTheme = theme === "dark" ? "light" : "dark";
              setTheme(nextTheme);
              localStorage.setItem("theme", nextTheme);
              if (nextTheme === "light") {
                document.documentElement.classList.add("light");
              } else {
                document.documentElement.classList.remove("light");
              }
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white/5 text-ink-1 hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-indigo-400" />}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-1 focus:outline-none"
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 top-[60px] z-40 bg-slate-900/10 backdrop-blur-xs md:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.25 }}
              className="absolute right-0 top-0 h-[calc(100vh-60px)] w-64 sm:w-72 bg-base/95 border-l border-border p-5 shadow-2xl overflow-y-auto backdrop-blur-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-1 text-left">
                <p className="text-[9px] uppercase font-bold tracking-widest text-ink-4 mb-2 mt-1 font-mono">Navigation</p>
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setOpen(false)}
                    className="py-4 text-sm font-semibold text-ink-2 hover:text-accent transition-colors border-b border-border-subtle"
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="mt-8 flex flex-col gap-3">
                  <a
                    href={PHONE_TEL}
                    onClick={() => { setOpen(false); trackContact(); }}
                    className="flex h-11 items-center justify-center rounded-lg border border-border bg-surface-2 text-xs font-mono font-medium text-ink-2 hover:bg-surface-3 transition-colors gap-2"
                  >
                    📞 {PHONE_NUMBER}
                  </a>
                  <a
                    href={WA_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => { setOpen(false); trackContact(); }}
                    className="flex h-11 items-center justify-center rounded-lg border border-border bg-white text-xs font-semibold text-ink-2 hover:bg-surface-2 transition-colors"
                  >
                    💬 WhatsApp Us
                  </a>
                  <Link
                    to="/contact"
                    onClick={() => setOpen(false)}
                    className="btn-primary-forest flex h-11 items-center justify-center rounded-lg text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    Book Consultation
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
