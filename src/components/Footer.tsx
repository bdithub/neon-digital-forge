const Footer = () => {
  return (
    <footer className="border-t border-border/30 py-11">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-[0.95rem] font-medium text-foreground/80">
            Websiy<span className="text-primary">.</span>
          </span>
          <div className="flex gap-6 text-[13px] text-muted-foreground">
            <a href="#services" className="transition-colors hover:text-foreground">Services</a>
            <a href="#portfolio" className="transition-colors hover:text-foreground">Work</a>
            <a href="#about" className="transition-colors hover:text-foreground">About</a>
            <a href="#contact" className="transition-colors hover:text-foreground">Contact</a>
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
