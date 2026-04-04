import { ExternalLink } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const projects = [
  { title: "E-Commerce Platform", category: "WordPress / WooCommerce", color: "from-primary/20 to-blue-500/20" },
  { title: "SaaS Dashboard", category: "Laravel / React", color: "from-purple-500/20 to-primary/20" },
  { title: "Booking System", category: "Laravel / API Integration", color: "from-primary/20 to-emerald-500/20" },
  { title: "Corporate Website", category: "WordPress / Custom Theme", color: "from-orange-500/20 to-primary/20" },
  { title: "Payment Portal", category: "Laravel / Stripe", color: "from-primary/20 to-cyan-500/20" },
  { title: "Automation Dashboard", category: "n8n / REST API", color: "from-pink-500/20 to-primary/20" },
];

const Portfolio = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="portfolio" className="relative py-24">
      <div ref={ref} className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <span className="mb-4 inline-block text-sm font-medium uppercase tracking-wider text-primary">
            Portfolio
          </span>
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Recent Projects
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <div
              key={project.title}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 neon-border-hover hover:-translate-y-1 ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className={`h-48 bg-gradient-to-br ${project.color} flex items-center justify-center`}>
                <div className="rounded-xl border border-border/50 bg-card/80 px-6 py-4 text-sm font-medium text-foreground backdrop-blur">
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
                <h3 className="text-lg font-semibold text-foreground">{project.title}</h3>
                <p className="text-sm text-muted-foreground">{project.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
