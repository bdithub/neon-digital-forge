import { Globe, Code2, Zap, CreditCard, Brain } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Badge } from "@/components/ui/badge";

const services = [
  {
    icon: Globe,
    title: "WordPress Development",
    description: "Custom themes, plugins, and full solutions built for performance and scale.",
  },
  {
    icon: Code2,
    title: "Laravel Web Applications",
    description: "Robust web apps — from SaaS platforms to enterprise-grade solutions.",
  },
  {
    icon: Zap,
    title: "Automation & API Integration",
    description: "Streamline workflows with n8n, custom APIs, and third-party integrations.",
  },
  {
    icon: CreditCard,
    title: "Payment Gateway Integration",
    description: "Secure payment flows with Stripe, PayPal, bKash, and custom gateways.",
  },
  {
    icon: Brain,
    title: "AI-Powered Solutions",
    description: "Build smart, AI-driven applications using tools like Lovable AI, including automation systems, SaaS apps, and intelligent workflows.",
    badge: "AI POWERED",
  },
];

const Services = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="services" className="relative py-20">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Services
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            What we do
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-6 [&>div]:w-full [&>div]:sm:w-[calc(50%-12px)] [&>div]:lg:w-[calc(25%-18px)]">
          {services.map((service, i) => (
            <div
              key={service.title}
              className={`group rounded-2xl border border-border/50 bg-card p-9 transition-all duration-500 hover:border-primary/30 hover:neon-glow ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              {"badge" in service && service.badge && (
                <Badge variant="default" className="mb-3 text-[0.65rem] tracking-widest uppercase">
                  {service.badge}
                </Badge>
              )}
              <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-xl bg-secondary text-primary transition-all group-hover:neon-glow">
                <service.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-[1.1rem] font-semibold text-foreground transition-colors group-hover:text-primary">
                {service.title}
              </h3>
              <p className="text-[0.9rem] leading-relaxed text-muted-foreground">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
