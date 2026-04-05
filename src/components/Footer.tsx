import { useSiteTable } from "@/hooks/useSiteContent";
import { Link } from "react-router-dom";

const Footer = () => {
  const { data: links } = useSiteTable<{ id: string; label: string; url: string; sort_order: number }>("site_footer_links");

  return (
    <footer className="border-t border-border/30 py-11">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-[0.95rem] font-medium text-foreground/80">
            Websiy<span className="text-primary">.</span>
          </span>
          <div className="flex gap-6 text-[13px] text-muted-foreground">
            {links.map((link) =>
              link.url.startsWith("/") ? (
                <Link key={link.id} to={link.url} className="transition-colors hover:text-foreground">{link.label}</Link>
              ) : (
                <a key={link.id} href={link.url} className="transition-colors hover:text-foreground">{link.label}</a>
              )
            )}
          </div>
        </div>
        <div className="mt-6 text-center text-xs text-muted-foreground/50">
          © {new Date().getFullYear()} Websiy Agency. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
