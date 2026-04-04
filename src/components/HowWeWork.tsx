import { Lightbulb, Palette, Code, Rocket } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const steps = [
  { icon: Lightbulb, title: "Idea", description: "Discuss your vision and build a clear roadmap." },
  { icon: Palette, title: "Design", description: "Craft modern UI/UX tailored to your brand." },
  { icon: Code, title: "Develop", description: "Build with clean code and best practices." },
  { icon: Rocket, title: "Launch", description: "Deploy, optimize, and go live with confidence." },
];

const HowWeWork = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="process" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="mb-20 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Process
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How we work
          </h2>
        </div>

        <div className="grid gap-px overflow-hidden rounded-2xl border border-border/50 bg-border/50 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className={`relative bg-background p-8 transition-all duration-500 hover:bg-secondary/30 ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <span className="mb-4 block text-[11px] font-medium text-muted-foreground/50">
                0{i + 1}
              </span>
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary">
                <step.icon className="h-4 w-4" />
              </div>
              <h3 className="mb-2 text-sm font-semibold text-foreground">{step.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowWeWork;
