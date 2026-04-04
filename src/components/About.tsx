import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const stats = [
  { value: "50+", label: "Projects Delivered" },
  { value: "30+", label: "Happy Clients" },
  { value: "99%", label: "Client Satisfaction" },
  { value: "3+", label: "Years Experience" },
];

const About = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="about" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div
            className={`transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
              About Websiy Agency
            </p>
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Bangladesh-based team building modern digital products
            </h2>
            <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
              We help ambitious businesses launch fast, scale confidently, and automate critical workflows with premium WordPress and Laravel solutions.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              From marketing websites to custom web applications, our focus stays on performance, usability, and systems that grow with your business.
            </p>
          </div>

          <div
            className={`grid grid-cols-2 gap-4 transition-all duration-700 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
            style={{ transitionDelay: "150ms" }}
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border/50 bg-secondary/20 p-6 transition-all hover:border-primary/30 hover:neon-glow"
              >
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
                <div className="mt-2 text-xs leading-relaxed text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
