import { Globe, Code2, Zap, CreditCard } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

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
];

const Services = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="services" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Services
          </p>
          <h2 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            What we do
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => (
            <div
              key={service.title}
              className={`group rounded-2xl border border-border/50 bg-card p-10 transition-all duration-500 hover:border-primary/30 hover:neon-glow ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-primary transition-all group-hover:neon-glow">
                <service.icon className="h-7 w-7" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground transition-colors group-hover:text-primary">
                {service.title}
              </h3>
              <p className="text-base leading-relaxed text-muted-foreground">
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
