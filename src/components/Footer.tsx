const Footer = () => {
  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div>
            <span className="text-xl font-bold text-foreground">
              Websiy<span className="text-primary">.</span>
            </span>
            <p className="mt-1 text-sm text-muted-foreground">
              Premium Web & Software Development
            </p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#services" className="transition-colors hover:text-primary">Services</a>
            <a href="#portfolio" className="transition-colors hover:text-primary">Portfolio</a>
            <a href="#about" className="transition-colors hover:text-primary">About</a>
            <a href="#contact" className="transition-colors hover:text-primary">Contact</a>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Websiy Agency. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
