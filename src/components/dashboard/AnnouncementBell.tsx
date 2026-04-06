import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
}

export function AnnouncementBell() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('announcements').select('*').eq('status', 'active').order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setAnnouncements(data as any); });
    supabase.from('announcement_reads').select('announcement_id').eq('user_id', user.id)
      .then(({ data }) => { if (data) setReadIds(new Set(data.map((r: any) => r.announcement_id))); });
  }, [user]);

  const unreadCount = announcements.filter((a) => !readIds.has(a.id)).length;

  const markAsRead = async (id: string) => {
    if (readIds.has(id) || !user) return;
    await supabase.from('announcement_reads').insert({ announcement_id: id, user_id: user.id });
    setReadIds((prev) => new Set([...prev, id]));
  };

  const typeBadgeColor: Record<string, string> = {
    info: 'bg-blue-500/20 text-blue-400',
    update: 'bg-primary/20 text-primary',
    offer: 'bg-green-500/20 text-green-400',
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 max-h-96 overflow-auto" align="end">
        <div className="p-3 border-b border-border/50">
          <p className="font-semibold text-foreground text-sm">Announcements</p>
        </div>
        {announcements.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-6">No announcements</p>
        ) : (
          <div className="divide-y divide-border/30">
            {announcements.map((a) => {
              const isUnread = !readIds.has(a.id);
              return (
                <button
                  key={a.id}
                  className={`w-full text-left p-3 hover:bg-muted/50 transition-colors ${isUnread ? 'bg-primary/5' : ''}`}
                  onClick={() => markAsRead(a.id)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-foreground text-sm truncate flex-1">{a.title}</span>
                    {isUnread && <Badge className="bg-primary/20 text-primary text-[10px] px-1.5 py-0">NEW</Badge>}
                    <Badge className={`text-[10px] px-1.5 py-0 ${typeBadgeColor[a.type] || ''}`}>{a.type}</Badge>
                  </div>
                  <p className="text-muted-foreground text-xs line-clamp-2">{a.message}</p>
                  <p className="text-muted-foreground/60 text-[10px] mt-1">{format(new Date(a.created_at), 'MMM d, yyyy')}</p>
                </button>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
