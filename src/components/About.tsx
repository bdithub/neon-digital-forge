import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const stats = [
  { value: "50+", label: "Projects" },
  { value: "30+", label: "Clients" },
  { value: "99%", label: "Satisfaction" },
  { value: "3+", label: "Years" },
];

const About = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="about" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="grid items-center gap-20 lg:grid-cols-2">
          <div
            className={`transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
              About
            </p>
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Building the future of web
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Websiy Agency is a Bangladesh-based web and software company
              specializing in modern, scalable digital solutions. We combine WordPress
              flexibility with Laravel power to deliver products that drive real growth.
            </p>
          </div>

          <div
            className={`grid grid-cols-2 gap-3 transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
            style={{ transitionDelay: "200ms" }}
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border/50 bg-secondary/20 p-6 text-center transition-all hover:border-primary/20 hover:neon-glow"
              >
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
