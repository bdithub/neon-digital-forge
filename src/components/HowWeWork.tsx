import { Lightbulb, Palette, Code, Rocket } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const steps = [
  { icon: Lightbulb, title: "Idea", description: "We define the vision, goals, and product roadmap together." },
  { icon: Palette, title: "Design", description: "We craft premium UI/UX that fits your brand and audience." },
  { icon: Code, title: "Development", description: "We build with scalable architecture, clean code, and speed in mind." },
  { icon: Rocket, title: "Launch", description: "We deploy, optimize, and support your product after go-live." },
];

const HowWeWork = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="process" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-20 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            How We Work
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From idea to launch
          </h2>
        </div>

        <div className="relative">
          <div className="absolute left-[12.5%] right-[12.5%] top-10 hidden h-px bg-border/70 lg:block" />
          <div className="grid gap-6 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className={`relative rounded-2xl border border-border/50 bg-card p-8 text-center transition-all duration-500 hover:border-primary/30 hover:neon-glow ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
                style={{ transitionDelay: `${i * 120}ms` }}
              >
                <div className="relative mb-6 flex justify-center">
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-secondary text-primary neon-glow">
                    <step.icon className="h-5 w-5" />
                  </div>
                </div>
                <span className="mb-3 block text-[11px] font-medium uppercase tracking-[0.25em] text-muted-foreground/70">
                  0{i + 1}
                </span>
                <h3 className="mb-3 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowWeWork;
