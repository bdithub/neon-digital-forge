import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['contact-messages-unread-count'],
    queryFn: async () => {
      const { count } = await supabase
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false);
      return count ?? 0;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['contact-messages-recent'],
    queryFn: async () => {
      const { data } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      return data ?? [];
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel('contact-messages-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contact_messages' }, () => {
        qc.invalidateQueries({ queryKey: ['contact-messages-unread-count'] });
        qc.invalidateQueries({ queryKey: ['contact-messages-recent'] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  const markAsRead = async (id: string) => {
    await supabase.from('contact_messages').update({ is_read: true }).eq('id', id);
    qc.invalidateQueries({ queryKey: ['contact-messages-unread-count'] });
    qc.invalidateQueries({ queryKey: ['contact-messages-recent'] });
  };

  const markAllRead = async () => {
    await supabase.from('contact_messages').update({ is_read: true }).eq('is_read', false);
    qc.invalidateQueries({ queryKey: ['contact-messages-unread-count'] });
    qc.invalidateQueries({ queryKey: ['contact-messages-recent'] });
  };

  const handleClick = async (msg: any) => {
    if (!msg.is_read) await markAsRead(msg.id);
    setOpen(false);
    navigate('/admin/website?tab=messages');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d5f244] px-1 text-[11px] font-bold text-black">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 p-0 border-border/50 bg-[#111] text-foreground"
      >
        <div className="flex items-center justify-between border-b border-border/30 px-4 py-3">
          <span className="text-sm font-semibold">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs text-[#d5f244] hover:underline"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </div>

        <div className="max-h-72 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">No messages yet</p>
          ) : (
            messages.map((msg) => (
              <button
                key={msg.id}
                onClick={() => handleClick(msg)}
                className={`w-full text-left px-4 py-3 border-b border-border/20 hover:bg-white/5 transition-colors ${
                  !msg.is_read ? 'bg-[#d5f244]/5 border-l-2 border-l-[#d5f244]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${!msg.is_read ? 'font-semibold text-[#d5f244]' : 'text-foreground'}`}>
                    {msg.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{timeAgo(msg.created_at)}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{msg.message}</p>
              </button>
            ))
          )}
        </div>

        <div className="border-t border-border/30 p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-[#d5f244] hover:text-[#d5f244] hover:bg-white/5"
            onClick={() => { setOpen(false); navigate('/admin/website?tab=messages'); }}
          >
            View All Messages
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
