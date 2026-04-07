import { useState } from "react";
import { Menu, X, LogIn, LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

const navLinks = [
  { label: "Services", href: "#services" },
  { label: "How We Work", href: "#process" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading, role } = useAuth();

  const dashboardPath = role === 'admin' ? '/admin' : '/client/dashboard';

  const renderAuthButton = (mobile = false) => {
    if (loading) {
      return <Skeleton className={mobile ? "h-10 w-full rounded-full" : "h-8 w-20 rounded-full"} />;
    }

    if (user) {
      return (
        <Link to={dashboardPath} onClick={mobile ? () => setIsOpen(false) : undefined}>
          <Button
            size={mobile ? "default" : "sm"}
            variant="outline"
            className={mobile ? "w-full rounded-full text-sm" : "rounded-full px-5 text-xs font-medium mr-2"}
          >
            <LayoutDashboard className="mr-1 h-3 w-3" /> Dashboard
          </Button>
        </Link>
      );
    }

    return (
      <Link to="/login" onClick={mobile ? () => setIsOpen(false) : undefined}>
        <Button
          size={mobile ? "default" : "sm"}
          variant="outline"
          className={mobile ? "w-full rounded-full text-sm" : "rounded-full px-5 text-xs font-medium mr-2"}
        >
          <LogIn className="mr-1 h-3 w-3" /> Login
        </Button>
      </Link>
    );
  };

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <a href="#" className="text-lg font-bold tracking-tight text-foreground">
          Websiy<span className="text-primary">.</span>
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
          {renderAuthButton()}
          <a href="#contact">
            <Button size="sm" className="rounded-full px-5 text-xs font-medium">
              Get Started
            </Button>
          </a>
        </div>

        <button
          type="button"
          className="text-foreground md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-border/40 bg-background/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-4 px-6 py-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[0.95rem] text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </a>
            ))}
            {renderAuthButton(true)}
            <a href="#contact" onClick={() => setIsOpen(false)}>
              <Button className="mt-2 w-full rounded-full text-sm">Get Started</Button>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
