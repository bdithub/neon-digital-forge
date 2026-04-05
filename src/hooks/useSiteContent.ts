import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useSiteContent<T = Record<string, any>>(section: string, fallback: T) {
  const { data, isLoading } = useQuery({
    queryKey: ["site-content", section],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_content" as any)
        .select("content")
        .eq("section", section)
        .maybeSingle() as any;
      if (error) throw error;
      return (data?.content as T) ?? fallback;
    },
    staleTime: 5 * 60 * 1000,
  });
  return { data: data ?? fallback, isLoading };
}

export function useSiteTable<T>(table: string, orderBy = "sort_order") {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["site-table", table],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(table as any)
        .select("*")
        .order(orderBy) as any;
      if (error) throw error;
      return (data as T[]) ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
  return { data: data ?? [], isLoading, refetch };
}
