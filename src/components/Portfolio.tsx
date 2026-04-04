import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const projects = [
  { title: "E-Commerce Platform", category: "WordPress / WooCommerce" },
  { title: "SaaS Dashboard", category: "Laravel / React" },
  { title: "Booking System", category: "Laravel / API" },
  { title: "Corporate Website", category: "WordPress / Custom" },
  { title: "Payment Portal", category: "Laravel / Stripe" },
  { title: "Automation Suite", category: "n8n / REST API" },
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
            Selected projects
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
              <div className="flex h-52 items-center justify-center bg-gradient-to-br from-primary/15 via-secondary/60 to-card px-6">
                <div className="rounded-xl border border-border/50 bg-background/40 px-5 py-3 text-xs font-medium text-foreground/75 backdrop-blur-sm">
                  {project.category}
                </div>
              </div>

              <div className="absolute inset-0 flex items-center justify-center bg-background/75 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <Button className="rounded-full px-6 text-sm font-semibold neon-glow">
                  View Project <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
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
