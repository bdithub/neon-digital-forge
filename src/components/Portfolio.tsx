import { ExternalLink } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const projects = [
  { title: "E-Commerce Platform", category: "WordPress / WooCommerce", gradient: "from-primary/20 via-blue-500/10 to-transparent" },
  { title: "SaaS Dashboard", category: "Laravel / React", gradient: "from-purple-500/20 via-primary/10 to-transparent" },
  { title: "Booking System", category: "Laravel / API", gradient: "from-primary/20 via-emerald-500/10 to-transparent" },
  { title: "Corporate Website", category: "WordPress / Custom", gradient: "from-orange-500/20 via-primary/10 to-transparent" },
  { title: "Payment Portal", category: "Laravel / Stripe", gradient: "from-cyan-500/20 via-primary/10 to-transparent" },
  { title: "Automation Suite", category: "n8n / REST API", gradient: "from-pink-500/20 via-primary/10 to-transparent" },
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
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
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
              <div className={`h-48 bg-gradient-to-br ${project.gradient} flex items-center justify-center`}>
                <div className="rounded-lg border border-border/30 bg-secondary/50 px-5 py-3 text-xs font-medium text-foreground/70">
                  {project.category}
                </div>
              </div>
              {/* Hover overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <button className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105">
                  View Project <ExternalLink className="h-4 w-4" />
                </button>
              </div>
              <div className="p-5">
                <h3 className="text-base font-semibold text-foreground">{project.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{project.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
