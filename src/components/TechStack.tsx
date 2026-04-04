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
    <section className="relative py-24">
      <div ref={ref} className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <span className="mb-4 inline-block text-sm font-medium uppercase tracking-wider text-primary">
            Technologies
          </span>
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Our Tech Stack
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          {techs.map((tech, i) => (
            <div
              key={tech.name}
              className={`group flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-8 py-6 transition-all duration-500 hover:-translate-y-1 neon-border-hover ${
                isVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <span className="text-4xl transition-transform duration-300 group-hover:scale-110">
                {tech.icon}
              </span>
              <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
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
