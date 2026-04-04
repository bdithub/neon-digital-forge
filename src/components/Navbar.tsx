import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Services", href: "#services" },
  { label: "How We Work", href: "#process" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
        <nav className="glass-strong rounded-full border border-border/60 px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <a href="#" className="text-lg font-bold tracking-tight text-foreground">
              Websiy <span className="text-primary">Agency</span>
            </a>

            <div className="hidden items-center gap-8 md:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
              <a href="#contact">
                <Button size="sm" className="rounded-full px-5 text-xs font-semibold neon-glow">
                  Get Started
                </Button>
              </a>
            </div>

            <button
              type="button"
              className="text-foreground md:hidden"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {isOpen && (
            <div className="mt-4 rounded-3xl border border-border/50 bg-background/95 px-6 py-6 md:hidden">
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <a href="#contact" onClick={() => setIsOpen(false)}>
                  <Button className="mt-2 w-full rounded-full text-sm font-medium neon-glow">
                    Get Started
                  </Button>
                </a>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
