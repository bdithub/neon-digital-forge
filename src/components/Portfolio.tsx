import { ExternalLink } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useRef } from "react";

const projects = [
  { title: "E-Commerce Platform", category: "WordPress / WooCommerce", gradient: "from-primary/10 via-blue-500/5 to-transparent" },
  { title: "SaaS Dashboard", category: "Laravel / React", gradient: "from-purple-500/10 via-primary/5 to-transparent" },
  { title: "Booking System", category: "Laravel / API", gradient: "from-primary/10 via-emerald-500/5 to-transparent" },
  { title: "Corporate Website", category: "WordPress / Custom", gradient: "from-orange-500/10 via-primary/5 to-transparent" },
  { title: "Payment Portal", category: "Laravel / Stripe", gradient: "from-cyan-500/10 via-primary/5 to-transparent" },
  { title: "Automation Suite", category: "n8n / REST API", gradient: "from-pink-500/10 via-primary/5 to-transparent" },
];

const Portfolio = () => {
  const { ref, isVisible } = useScrollAnimation();
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <section id="portfolio" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-7xl px-6">
        <div className="mb-16">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Portfolio
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Selected work
          </h2>
        </div>

        {/* Horizontal scrolling showcase */}
        <div
          ref={scrollRef}
          className="scroll-snap-x flex gap-5 overflow-x-auto pb-4"
          style={{ scrollbarWidth: "none" }}
        >
          {projects.map((project, i) => (
            <div
              key={project.title}
              className={`group relative min-w-[300px] flex-shrink-0 overflow-hidden rounded-2xl glass transition-all duration-500 hover:neon-glow sm:min-w-[340px] ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className={`h-44 bg-gradient-to-br ${project.gradient} flex items-center justify-center`}>
                <div className="glass rounded-lg px-5 py-3 text-xs font-medium text-foreground/70">
                  {project.category}
                </div>
              </div>
              {/* Hover overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-background/70 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <button className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-105">
                  View Project <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-5">
                <h3 className="text-sm font-semibold text-foreground">{project.title}</h3>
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
