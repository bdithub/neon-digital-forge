const Footer = () => {
  return (
    <footer className="border-t border-border/30 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <a href="#" className="text-lg font-bold tracking-tight text-foreground">
              Websiy <span className="text-primary">Agency</span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Premium websites and software systems for brands that want to look better, move faster, and scale smarter.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">Quick Links</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <a href="#services" className="block transition-colors hover:text-foreground">Services</a>
              <a href="#process" className="block transition-colors hover:text-foreground">How We Work</a>
              <a href="#portfolio" className="block transition-colors hover:text-foreground">Portfolio</a>
              <a href="#contact" className="block transition-colors hover:text-foreground">Contact</a>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">Company</h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <a href="#about" className="block transition-colors hover:text-foreground">About</a>
              <a href="#contact" className="block transition-colors hover:text-foreground">Book a Call</a>
              <a href="#contact" className="block transition-colors hover:text-foreground">Start a Project</a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-border/30 pt-6 text-center text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} Websiy Agency. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
