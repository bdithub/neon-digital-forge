import { ExternalLink } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSiteTable } from "@/hooks/useSiteContent";

const gradients = [
  "from-primary/20 via-primary/5 to-transparent",
  "from-primary/10 via-secondary to-transparent",
  "from-primary/15 via-secondary/80 to-transparent",
  "from-primary/20 via-muted/40 to-transparent",
  "from-primary/15 via-card to-transparent",
  "from-primary/20 via-secondary/70 to-transparent",
];

const Portfolio = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: projects } = useSiteTable<{ id: string; title: string; category: string; image_url: string; project_link: string; sort_order: number }>("site_portfolio");

  return (
    <section id="portfolio" className="relative py-20">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">Portfolio</p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">Selected work</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <div
              key={project.id}
              className={`group relative overflow-hidden rounded-2xl border border-border/50 bg-card transition-all duration-500 hover:border-primary/30 hover:neon-glow ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {project.image_url ? (
                <div className="flex h-52 items-center justify-center overflow-hidden">
                  <img src={project.image_url} alt={project.title} className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className={`flex h-52 items-center justify-center bg-gradient-to-br ${gradients[i % gradients.length]}`}>
                  <div className="glass rounded-lg px-5 py-3 text-[13px] font-medium text-foreground/70">{project.category}</div>
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-background/70 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                {project.project_link ? (
                  <a href={project.project_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-transform hover:scale-105">
                    View Project <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-transform hover:scale-105">
                    View Project <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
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
