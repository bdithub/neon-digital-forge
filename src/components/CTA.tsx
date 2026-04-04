import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const CTA = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-24">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
      <div
        ref={ref}
        className={`relative mx-auto max-w-4xl px-6 text-center transition-all duration-700 ${
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <h2 className="mb-6 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl xl:text-6xl">
          Ready to Build Your{" "}
          <span className="text-primary neon-text-glow">Next Project?</span>
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
          Let's turn your idea into a powerful digital product. Get in touch and
          let's start building something amazing together.
        </p>
        <Button size="lg" className="rounded-full px-10 py-6 text-lg font-semibold neon-glow-strong">
          Let's Talk <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </section>
  );
};

export default CTA;
