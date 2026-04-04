import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const CTA = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-32">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-[300px] w-[500px] rounded-full bg-primary/[0.04] blur-[120px]" />
      </div>

      <div
        ref={ref}
        className={`relative mx-auto max-w-3xl px-6 text-center transition-all duration-700 ${
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <h2 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Ready to Build Your <span className="text-primary neon-text-glow">Next Project?</span>
        </h2>
        <p className="mx-auto mb-10 max-w-lg text-base leading-relaxed text-muted-foreground">
          Let&apos;s turn your idea into a powerful digital product. Get in touch and let&apos;s start building something amazing.
        </p>
        <a href="#contact">
          <Button size="lg" className="rounded-full px-12 text-base font-semibold neon-glow-strong transition-all hover:scale-105">
            Let&apos;s Talk <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </a>
      </div>
    </section>
  );
};

export default CTA;
