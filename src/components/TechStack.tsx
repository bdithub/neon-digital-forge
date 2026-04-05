import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSiteTable } from "@/hooks/useSiteContent";

const emojiMap: Record<string, string> = {
  WordPress: "🌐", Laravel: "🔺", MySQL: "🗄️", API: "⚡", n8n: "🔗",
};

const TechStack = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: techs } = useSiteTable<{ id: string; name: string; icon_url: string; sort_order: number }>("site_tech_stack");

  return (
    <section className="relative py-32">
      <div ref={ref} className="mx-auto max-w-5xl px-6">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-primary">Tech Stack</p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">Tools we build with</h2>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {techs.map((tech, i) => (
            <div
              key={tech.id}
              className={`group flex items-center gap-3 rounded-full border border-border/50 bg-secondary/30 px-5 py-3.5 transition-all duration-500 hover:border-primary/20 hover:neon-glow ${isVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              {tech.icon_url ? (
                <img src={tech.icon_url} alt={tech.name} className="h-5 w-5 object-contain transition-transform duration-300 group-hover:scale-110" />
              ) : (
                <span className="text-lg transition-transform duration-300 group-hover:scale-110">{emojiMap[tech.name] || "🔧"}</span>
              )}
              <span className="text-[13px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
