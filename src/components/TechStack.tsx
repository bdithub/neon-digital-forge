import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const techs = [
  { name: "WordPress", icon: "🌐" },
  { name: "Laravel", icon: "🔺" },
  { name: "MySQL", icon: "🗄️" },
  { name: "REST API", icon: "⚡" },
  { name: "n8n", icon: "🔗" },
  { name: "React", icon: "⚛️" },
  { name: "Tailwind", icon: "🎨" },
  { name: "Stripe", icon: "💳" },
];

const TechStack = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Technologies
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Our stack
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {techs.map((tech, i) => (
            <div
              key={tech.name}
              className={`group flex items-center gap-3 rounded-full border border-border/50 bg-secondary/30 px-5 py-3 transition-all duration-500 hover:border-primary/20 hover:neon-glow ${
                isVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <span className="text-lg transition-transform duration-300 group-hover:scale-110">
                {tech.icon}
              </span>
              <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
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
