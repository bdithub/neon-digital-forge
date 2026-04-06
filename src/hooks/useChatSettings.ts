import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type PrechatField = {
  id: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'dropdown' | 'textarea';
  placeholder: string;
  required: boolean;
  order: number;
  options?: string[];
};

export type ChatSettings = {
  id: string;
  prechat_enabled: boolean;
  prechat_fields: PrechatField[];
  departments_enabled: boolean;
  welcome_message: string;
  auto_reply: string;
  chat_enabled: boolean;
  offline_message: string;
  auto_close_minutes: number;
  browser_notifications: boolean;
  sound_notifications: boolean;
  message_retention_days: number;
  button_text: string;
  button_position: string;
  theme_color: string;
};

export type ChatDepartment = {
  id: string;
  name: string;
  sort_order: number;
};

export function useChatSettings() {
  const settingsQuery = useQuery({
    queryKey: ['chat-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chat_settings')
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        ...data,
        prechat_fields: (Array.isArray(data.prechat_fields) ? data.prechat_fields : JSON.parse(data.prechat_fields as string)) as PrechatField[],
      } as ChatSettings;
    },
  });

  const departmentsQuery = useQuery({
    queryKey: ['chat-departments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chat_departments')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return (data || []) as ChatDepartment[];
    },
  });

  return {
    settings: settingsQuery.data ?? null,
    departments: departmentsQuery.data ?? [],
    isLoading: settingsQuery.isLoading || departmentsQuery.isLoading,
  };
}
