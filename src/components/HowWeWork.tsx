import { Lightbulb, Palette, Code, Rocket } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const steps = [
  { icon: Lightbulb, title: "Idea", description: "We discuss your goals and plan the perfect solution." },
  { icon: Palette, title: "Design", description: "Crafting sleek, user-centric interfaces and wireframes." },
  { icon: Code, title: "Development", description: "Building robust applications with clean, scalable code." },
  { icon: Rocket, title: "Launch", description: "Testing, deploying, and launching your product live." },
];

const HowWeWork = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="process" className="relative py-20">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Process
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            Idea to Launch
          </h2>
        </div>

        <div className="relative">
          {/* Animated connecting line */}
          <div className="absolute left-[12.5%] right-[12.5%] top-[36px] hidden h-px lg:block">
            <div
              className={`h-full bg-gradient-to-r from-primary/0 via-primary/60 to-primary/0 transition-all duration-1500 ease-out ${
                isVisible ? "w-full opacity-100" : "w-0 opacity-0"
              }`}
              style={{ transitionDelay: "300ms" }}
            />
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className={`flex flex-col items-center text-center transition-all duration-500 ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
                style={{ transitionDelay: `${i * 120}ms` }}
              >
                {/* Icon circle */}
                <div className="relative z-10 mb-5 flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-primary/50 bg-background">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>

                {/* Step label */}
                <span className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  Step {i + 1}
                </span>

                {/* Title */}
                <h3 className="mb-3 text-lg font-bold text-foreground">{step.title}</h3>

                {/* Description */}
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
