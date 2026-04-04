import { Globe, Code2, Zap, CreditCard } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const services = [
  {
    icon: Globe,
    title: "WordPress Development",
    description:
      "Custom themes, plugins, and full WordPress solutions built for performance, security, and scalability.",
  },
  {
    icon: Code2,
    title: "Laravel Web Applications",
    description:
      "Robust, scalable web applications built with Laravel — from SaaS platforms to enterprise solutions.",
  },
  {
    icon: Zap,
    title: "Automation & API Integration",
    description:
      "Streamline workflows with n8n automation, custom APIs, and third-party integrations that save time.",
  },
  {
    icon: CreditCard,
    title: "Payment Gateway Integration",
    description:
      "Secure payment solutions with Stripe, PayPal, bKash, and custom gateway implementations.",
  },
];

const Services = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="services" className="relative py-24">
      <div ref={ref} className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <span className="mb-4 inline-block text-sm font-medium uppercase tracking-wider text-primary">
            Our Services
          </span>
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            What We Do Best
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => (
            <div
              key={service.title}
              className={`group rounded-2xl border border-border bg-card p-8 transition-all duration-500 neon-border-hover hover:-translate-y-1 ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-10 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="mb-5 inline-flex rounded-xl bg-primary/10 p-3 text-primary transition-all group-hover:neon-glow">
                <service.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-3 text-lg font-semibold text-foreground">
                {service.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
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
