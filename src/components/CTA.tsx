import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSiteContent } from "@/hooks/useSiteContent";

const defaultCta = {
  title: "Ready to Build Your",
  highlight: "Next Project?",
  description: "Let's turn your idea into a powerful digital product. Get in touch and let's start building something amazing.",
  button_text: "Let's Talk",
};

const CTA = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: cta } = useSiteContent("cta", defaultCta);

  return (
    <section className="relative py-20">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-[300px] w-[500px] rounded-full bg-primary/[0.04] blur-[120px]" />
      </div>
      <div
        ref={ref}
        className={`relative mx-auto max-w-3xl px-6 text-center transition-all duration-700 ${isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
      >
        <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {cta.title} <span className="text-primary neon-text-glow">{cta.highlight}</span>
        </h2>
        <p className="mx-auto mb-10 max-w-lg text-[0.95rem] leading-relaxed text-muted-foreground">{cta.description}</p>
        <a href="#contact">
          <Button size="lg" className="rounded-full px-10 text-sm font-semibold neon-glow-strong transition-all hover:scale-105">
            {cta.button_text} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </a>
      </div>
    </section>
  );
};

export default CTA;
