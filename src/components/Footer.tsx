const Footer = () => {
  return (
    <footer className="border-t border-border/30 py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-sm font-medium text-foreground/80">
            Websiy<span className="text-primary">.</span>
          </span>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#services" className="transition-colors hover:text-foreground">Services</a>
            <a href="#portfolio" className="transition-colors hover:text-foreground">Work</a>
            <a href="#about" className="transition-colors hover:text-foreground">About</a>
            <a href="#contact" className="transition-colors hover:text-foreground">Contact</a>
          </div>
        </div>
        <div className="mt-6 text-center text-[11px] text-muted-foreground/50">
          © {new Date().getFullYear()} Websiy Agency. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
