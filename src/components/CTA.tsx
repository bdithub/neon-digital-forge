import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const CTA = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-32">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-[320px] w-[560px] rounded-full bg-primary/[0.05] blur-[140px]" />
      </div>

      <div
        ref={ref}
        className={`relative mx-auto max-w-4xl px-6 text-center transition-all duration-700 ${
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Ready to Build Your <span className="text-primary neon-text-glow">Next Project?</span>
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Partner with Websiy Agency to create a website or software product that feels premium, performs fast, and scales with your business.
        </p>
        <a href="#contact">
          <Button size="lg" className="rounded-full px-10 text-sm font-semibold neon-glow-strong transition-all hover:scale-105">
            Start Your Project <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </a>
      </div>
    </section>
  );
};

export default CTA;
