import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const techs = [
  { name: "WordPress", icon: "W" },
  { name: "Laravel", icon: "L" },
  { name: "MySQL", icon: "M" },
  { name: "REST API", icon: "A" },
  { name: "n8n", icon: "N" },
];

const TechStack = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Tech Stack
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Built with proven technologies
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {techs.map((tech, i) => (
            <div
              key={tech.name}
              className={`group flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-secondary/20 p-6 text-center transition-all duration-500 hover:-translate-y-1 hover:border-primary/30 hover:neon-glow ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-card text-lg font-bold text-primary transition-transform duration-300 group-hover:scale-110">
                {tech.icon}
              </div>
              <span className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                {tech.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
