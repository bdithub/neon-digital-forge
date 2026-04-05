import { Quote, Star, ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    text: "Websiy Agency completely transformed our online presence. Their WordPress expertise and attention to detail helped us launch a fast, modern website that truly represents our brand.",
    name: "Rahim Ahmed",
    role: "Business Owner",
    initials: "RA",
  },
  {
    text: "We needed a custom Laravel system for our operations, and they delivered beyond expectations. The platform is smooth, scalable, and exactly what we needed.",
    name: "Tanvir Hasan",
    role: "Startup Founder",
    initials: "TH",
  },
  {
    text: "Their automation and API integration saved us countless hours of manual work. Highly professional team with strong technical skills.",
    name: "Nusrat Jahan",
    role: "eCommerce Manager",
    initials: "NJ",
  },
  {
    text: "From design to development, everything was handled perfectly. If you're looking for a reliable web and software agency, Websiy is the right choice.",
    name: "Mahmudul Karim",
    role: "Entrepreneur",
    initials: "MK",
  },
];

const Testimonials = () => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section id="testimonials" className="relative py-32">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Testimonials
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            What Our Clients Say
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-muted-foreground">
            Real feedback from clients we've worked with — delivering websites and software that drive results.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className={`group rounded-2xl border border-border/50 bg-card p-8 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:neon-glow ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <Quote className="mb-4 h-6 w-6 text-primary opacity-60" />
              <p className="mb-6 text-[0.95rem] leading-relaxed text-muted-foreground">
                "{t.text}"
              </p>
              <div className="mb-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border border-border">
                  <AvatarFallback className="bg-secondary text-xs font-semibold text-primary">
                    {t.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="mb-6 text-[0.95rem] text-muted-foreground">
            Join our happy clients and start your project today.
          </p>
          <a href="#contact">
            <Button size="lg" className="rounded-full px-10 text-sm font-semibold neon-glow-strong transition-all hover:scale-105">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
