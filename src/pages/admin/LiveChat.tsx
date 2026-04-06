import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageSquare, Send, X, Volume2, ArrowLeft, Trash2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useChatSettings } from '@/hooks/useChatSettings';
import { useIsMobile } from '@/hooks/use-mobile';
import { toast } from 'sonner';

type Chat = {
  id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  service_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  department_id: string | null;
};

type ChatMessage = {
  id: string;
  chat_id: string;
  sender: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type QuickReply = {
  id: string;
  shortcode: string;
  message: string;
};

const playNotificationSound = () => {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
};

const requestNotificationPermission = () => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
};

const showBrowserNotification = (title: string, body: string) => {
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    new Notification(title, { body, icon: '/placeholder.svg' });
  }
};

const timeAgo = (ts: string) => {
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(ts).toLocaleDateString();
};

export default function AdminLiveChat() {
  const queryClient = useQueryClient();
  const { departments } = useChatSettings();
  const isMobile = useIsMobile();
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [suggestions, setSuggestions] = useState<QuickReply[]>([]);
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(0);
  const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { requestNotificationPermission(); }, []);

  const { data: chats = [] } = useQuery({
    queryKey: ['admin-chats'],
    queryFn: async () => {
      const { data } = await supabase.from('chats').select('*').order('updated_at', { ascending: false });
      return (data || []) as Chat[];
    },
  });

  const { data: quickReplies = [] } = useQuery({
    queryKey: ['quick-replies'],
    queryFn: async () => {
      const { data } = await supabase.from('chat_quick_replies').select('*');
      return (data || []) as QuickReply[];
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel('admin-chat-global')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chats' }, () => {
        queryClient.invalidateQueries({ queryKey: ['admin-chats'] });
        if (soundEnabled) playNotificationSound();
        showBrowserNotification('New Chat', 'A visitor started a new chat');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
        const msg = payload.new as ChatMessage;
        if (msg.sender === 'guest') {
          if (soundEnabled) playNotificationSound();
          showBrowserNotification('New Message', msg.message.slice(0, 60));
        }
        if (msg.chat_id === selectedChatId) {
          setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
        }
        queryClient.invalidateQueries({ queryKey: ['admin-chats'] });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chats' }, () => {
        queryClient.invalidateQueries({ queryKey: ['admin-chats'] });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages' }, (payload) => {
        const deletedId = (payload.old as any)?.id;
        if (deletedId) setMessages(prev => prev.filter(m => m.id !== deletedId));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedChatId, soundEnabled, queryClient]);

  useEffect(() => {
    if (!selectedChatId) { setMessages([]); return; }
    const fetch = async () => {
      const { data } = await supabase.from('chat_messages').select('*').eq('chat_id', selectedChatId).order('created_at', { ascending: true });
      if (data) setMessages(data);
      await supabase.from('chat_messages').update({ is_read: true } as any).eq('chat_id', selectedChatId).eq('sender', 'guest').eq('is_read', false);
    };
    fetch();
  }, [selectedChatId]);

  useEffect(() => {
    if (!selectedChatId) return;
    const ch = supabase.channel(`chat-${selectedChatId}`);
    ch.on('broadcast', { event: 'typing' }, (payload) => {
      if (payload.payload?.sender === 'guest') { setTyping(true); setTimeout(() => setTyping(false), 2000); }
    }).subscribe();
    channelRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, [selectedChatId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  const updateSuggestions = useCallback((value: string) => {
    const match = value.match(/#(\w{2,})$/);
    if (match) {
      const prefix = match[1].toLowerCase();
      setSuggestions(quickReplies.filter(qr => qr.shortcode.toLowerCase().startsWith(prefix)).slice(0, 5));
      setSelectedSuggestionIdx(0);
    } else {
      setSuggestions([]);
    }
  }, [quickReplies]);

  const applySuggestion = useCallback((qr: QuickReply) => {
    const newInput = input.replace(/#\w+$/, qr.message);
    setInput(newInput);
    setSuggestions([]);
    inputRef.current?.focus();
  }, [input]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !selectedChatId || sending) return;
    let msg = input.trim();
    const match = msg.match(/^#(\w+)$/);
    if (match) {
      const qr = quickReplies.find(r => r.shortcode === match[1]);
      if (qr) msg = qr.message;
    }
    setInput('');
    setSuggestions([]);
    setSending(true);
    await supabase.from('chat_messages').insert({ chat_id: selectedChatId, sender: 'admin', message: msg.slice(0, 1000) });
    setSending(false);
  }, [input, selectedChatId, sending, quickReplies]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length > 0) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedSuggestionIdx(i => Math.min(i + 1, suggestions.length - 1)); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedSuggestionIdx(i => Math.max(i - 1, 0)); return; }
      if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); applySuggestion(suggestions[selectedSuggestionIdx]); return; }
      if (e.key === 'Escape') { setSuggestions([]); return; }
    }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const sendTyping = useCallback(() => {
    if (!channelRef.current) return;
    channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { sender: 'admin' } });
  }, []);

  const deleteMessage = async (msgId: string) => {
    await supabase.from('chat_messages').delete().eq('id', msgId);
    setMessages(prev => prev.filter(m => m.id !== msgId));
    setDeletingMsgId(null);
    toast.success('Message deleted');
  };

  const closeChat = async (chatId: string) => {
    await supabase.from('chats').update({ status: 'closed' } as any).eq('id', chatId);
    queryClient.invalidateQueries({ queryKey: ['admin-chats'] });
    if (selectedChatId === chatId) {
      setSelectedChatId(null);
      if (isMobile) setMobileView('list');
    }
    toast.success('Chat closed');
  };

  const selectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    if (isMobile) setMobileView('chat');
  };

  const handleBack = () => {
    setMobileView('list');
    setSelectedChatId(null);
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);
  const activeChats = chats.filter(c => c.status === 'active');
  const closedChats = chats.filter(c => c.status === 'closed');

  const getDeptName = (deptId: string | null) => {
    if (!deptId) return null;
    return departments.find(d => d.id === deptId)?.name || null;
  };

  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const fetchUnread = async () => {
      const counts: Record<string, number> = {};
      for (const chat of chats) {
        const { count } = await supabase.from('chat_messages').select('*', { count: 'exact', head: true }).eq('chat_id', chat.id).eq('sender', 'guest').eq('is_read', false);
        if (count && count > 0) counts[chat.id] = count;
      }
      setUnreadCounts(counts);
    };
    if (chats.length) fetchUnread();
  }, [chats, messages]);

  const showList = !isMobile || mobileView === 'list';
  const showChat = !isMobile || mobileView === 'chat';

  // Chat list component
  const chatList = (
    <div className={`${isMobile ? 'w-full' : 'w-80'} flex flex-col border border-border/50 rounded-xl bg-card overflow-hidden`}>
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" /> Live Chats
        </h2>
        <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-1.5 rounded hover:bg-muted/50 transition-colors" title="Toggle sound">
          <Volume2 className={`h-3.5 w-3.5 ${soundEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
        </button>
      </div>

      <ScrollArea className="flex-1">
        {activeChats.length > 0 && (
          <div className="p-2">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">Active</p>
            {activeChats.map(chat => {
              const deptName = getDeptName(chat.department_id);
              return (
                <button key={chat.id} onClick={() => selectChat(chat.id)}
                  className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${selectedChatId === chat.id ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted/50'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground truncate">{chat.guest_name || 'Guest'}</span>
                    {unreadCounts[chat.id] && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full text-[10px] font-bold bg-primary text-primary-foreground px-1">
                        {unreadCounts[chat.id]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{chat.guest_email}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">{chat.service_type}</Badge>
                    {deptName && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{deptName}</Badge>}
                    <span className="text-[10px] text-muted-foreground">{timeAgo(chat.created_at)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {closedChats.length > 0 && (
          <div className="p-2 border-t border-border/50">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">Closed</p>
            {closedChats.map(chat => (
              <button key={chat.id} onClick={() => selectChat(chat.id)}
                className={`w-full text-left p-3 rounded-lg mb-1 transition-colors opacity-60 ${selectedChatId === chat.id ? 'bg-primary/10' : 'hover:bg-muted/50'}`}>
                <span className="text-sm text-foreground truncate block">{chat.guest_name || 'Guest'}</span>
                <span className="text-[10px] text-muted-foreground">{timeAgo(chat.created_at)}</span>
              </button>
            ))}
          </div>
        )}
        {chats.length === 0 && <p className="text-sm text-muted-foreground text-center p-8">No chats yet</p>}
      </ScrollArea>
    </div>
  );

  // Chat area component
  const chatArea = (
    <div className="flex-1 flex flex-col border border-border/50 rounded-xl bg-card overflow-hidden">
      {selectedChat ? (
        <>
          <div className="flex items-center justify-between p-3 md:p-4 border-b border-border/50">
            <div className="flex items-center gap-3 min-w-0">
              {isMobile && (
                <button onClick={handleBack} className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors shrink-0">
                  <ArrowLeft className="h-5 w-5 text-foreground" />
                </button>
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">{selectedChat.guest_name}</h3>
                <p className="text-xs text-muted-foreground truncate">{selectedChat.guest_email} • {selectedChat.guest_phone || 'No phone'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!isMobile && <Badge variant="outline" className="text-xs">{selectedChat.service_type}</Badge>}
              {!isMobile && getDeptName(selectedChat.department_id) && (
                <Badge variant="secondary" className="text-xs">{getDeptName(selectedChat.department_id)}</Badge>
              )}
              {selectedChat.status === 'active' && (
                <Button variant="outline" size="sm" className="text-xs" onClick={() => closeChat(selectedChat.id)}>
                  {isMobile ? <X className="h-4 w-4" /> : 'Close Chat'}
                </Button>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1 p-3 md:p-4">
            <div className="space-y-2">
              {messages.map(msg => (
                <div key={msg.id} className={`group flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className="relative max-w-[80%] md:max-w-[70%]">
                    <div className={`rounded-xl px-3 py-2 text-sm ${msg.sender === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
                      <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                      <p className="text-[10px] mt-1 opacity-60">{timeAgo(msg.created_at)}</p>
                    </div>
                    <button
                      onClick={() => setDeletingMsgId(msg.id)}
                      className="absolute -top-2 -right-2 hidden group-hover:flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-md transition-all hover:scale-110"
                      title="Delete message"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="rounded-xl px-3 py-2 text-xs bg-muted text-muted-foreground">Guest is typing...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {selectedChat.status === 'active' && (
            <div className="relative">
              {suggestions.length > 0 && (
                <div className="absolute bottom-full left-0 right-0 mx-4 mb-1 rounded-lg border border-border/50 overflow-hidden shadow-lg z-10 bg-card">
                  {suggestions.map((qr, idx) => (
                    <button key={qr.id} onClick={() => applySuggestion(qr)}
                      className={`w-full text-left px-3 py-2 flex items-center gap-3 transition-colors ${idx === selectedSuggestionIdx ? 'bg-primary/20' : 'hover:bg-muted/30'}`}>
                      <code className="text-xs font-mono shrink-0 text-primary">#{qr.shortcode}</code>
                      <span className="text-xs text-muted-foreground truncate">{qr.message}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 p-3 md:p-4 border-t border-border/50">
                <Input ref={inputRef} value={input}
                  onChange={e => { setInput(e.target.value); sendTyping(); updateSuggestions(e.target.value); }}
                  onKeyDown={handleKeyDown}
                  placeholder={isMobile ? "Type a message..." : "Type a message... (use #shortcode for quick replies)"}
                  className="flex-1 text-sm min-h-[44px]" maxLength={1000} autoFocus />
                <Button onClick={sendMessage} disabled={sending || !input.trim()} size="icon" className="min-h-[44px] min-w-[44px]">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          {selectedChat.status === 'closed' && (
            <div className="p-4 border-t border-border/50 text-center">
              <p className="text-xs text-muted-foreground">This chat has been closed.</p>
            </div>
          )}
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">Select a chat to start responding</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="flex h-[calc(100vh-5rem)] gap-0 md:gap-4">
        {showList && chatList}
        {showChat && chatArea}
      </div>

      <AlertDialog open={!!deletingMsgId} onOpenChange={(open) => !open && setDeletingMsgId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deletingMsgId && deleteMessage(deletingMsgId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
