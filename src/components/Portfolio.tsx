import { ExternalLink } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const projects = [
  { title: "E-Commerce Platform", category: "WordPress / WooCommerce", gradient: "from-primary/20 via-primary/5 to-transparent" },
  { title: "SaaS Dashboard", category: "Laravel / React", gradient: "from-primary/10 via-secondary to-transparent" },
  { title: "Booking System", category: "Laravel / API", gradient: "from-primary/15 via-secondary/80 to-transparent" },
  { title: "Corporate Website", category: "WordPress / Custom", gradient: "from-primary/20 via-muted/40 to-transparent" },
  { title: "Payment Portal", category: "Laravel / Stripe", gradient: "from-primary/15 via-card to-transparent" },
  { title: "Automation Suite", category: "n8n / REST API", gradient: "from-primary/20 via-secondary/70 to-transparent" },
];

const Portfolio = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="portfolio" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Portfolio
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            Selected work
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <div
              key={project.title}
              className={`group relative overflow-hidden rounded-2xl border border-border/50 bg-card transition-all duration-500 hover:border-primary/30 hover:neon-glow ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className={`flex h-52 items-center justify-center bg-gradient-to-br ${project.gradient}`}>
                <div className="glass rounded-lg px-5 py-3 text-[13px] font-medium text-foreground/70">
                  {project.category}
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-background/70 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <button className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-transform hover:scale-105">
                  View Project <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-5">
                <h3 className="text-[0.95rem] font-semibold text-foreground">{project.title}</h3>
                <p className="mt-1 text-[13px] text-muted-foreground">{project.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
