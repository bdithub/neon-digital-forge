import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageSquare, Send, X, Settings, Plus, Trash2, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [newShortcode, setNewShortcode] = useState('');
  const [newShortcodeMsg, setNewShortcodeMsg] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => { requestNotificationPermission(); }, []);

  // Fetch chats
  const { data: chats = [] } = useQuery({
    queryKey: ['admin-chats'],
    queryFn: async () => {
      const { data } = await supabase
        .from('chats')
        .select('*')
        .order('updated_at', { ascending: false });
      return (data || []) as Chat[];
    },
  });

  // Fetch quick replies
  const { data: quickReplies = [] } = useQuery({
    queryKey: ['quick-replies'],
    queryFn: async () => {
      const { data } = await supabase.from('chat_quick_replies').select('*');
      return (data || []) as QuickReply[];
    },
  });

  // Real-time: new chats & messages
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
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedChatId, soundEnabled, queryClient]);

  // Fetch messages for selected chat
  useEffect(() => {
    if (!selectedChatId) { setMessages([]); return; }
    const fetch = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', selectedChatId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
      // Mark guest messages as read
      await supabase
        .from('chat_messages')
        .update({ is_read: true } as any)
        .eq('chat_id', selectedChatId)
        .eq('sender', 'guest')
        .eq('is_read', false);
    };
    fetch();
  }, [selectedChatId]);

  // Typing indicator channel per selected chat
  useEffect(() => {
    if (!selectedChatId) return;
    const ch = supabase.channel(`chat-${selectedChatId}`);
    ch.on('broadcast', { event: 'typing' }, (payload) => {
      if (payload.payload?.sender === 'guest') {
        setTyping(true);
        setTimeout(() => setTyping(false), 2000);
      }
    }).subscribe();
    channelRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, [selectedChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !selectedChatId || sending) return;

    // Check for quick reply shortcode
    let msg = input.trim();
    const match = msg.match(/^#(\w+)$/);
    if (match) {
      const qr = quickReplies.find(r => r.shortcode === match[1]);
      if (qr) msg = qr.message;
    }

    setInput('');
    setSending(true);

    await supabase.from('chat_messages').insert({
      chat_id: selectedChatId,
      sender: 'admin',
      message: msg.slice(0, 1000),
    });

    setSending(false);
  }, [input, selectedChatId, sending, quickReplies]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const sendTyping = useCallback(() => {
    if (!channelRef.current) return;
    channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { sender: 'admin' } });
  }, []);

  const closeChat = async (chatId: string) => {
    await supabase.from('chats').update({ status: 'closed' } as any).eq('id', chatId);
    queryClient.invalidateQueries({ queryKey: ['admin-chats'] });
    if (selectedChatId === chatId) setSelectedChatId(null);
    toast.success('Chat closed');
  };

  const addQuickReply = async () => {
    if (!newShortcode.trim() || !newShortcodeMsg.trim()) return;
    await supabase.from('chat_quick_replies').insert({
      shortcode: newShortcode.trim(),
      message: newShortcodeMsg.trim(),
    });
    setNewShortcode('');
    setNewShortcodeMsg('');
    queryClient.invalidateQueries({ queryKey: ['quick-replies'] });
    toast.success('Quick reply added');
  };

  const deleteQuickReply = async (id: string) => {
    await supabase.from('chat_quick_replies').delete().eq('id', id);
    queryClient.invalidateQueries({ queryKey: ['quick-replies'] });
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);
  const activeChats = chats.filter(c => c.status === 'active');
  const closedChats = chats.filter(c => c.status === 'closed');

  // Count unread messages per chat
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const fetchUnread = async () => {
      const counts: Record<string, number> = {};
      for (const chat of chats) {
        const { count } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('chat_id', chat.id)
          .eq('sender', 'guest')
          .eq('is_read', false);
        if (count && count > 0) counts[chat.id] = count;
      }
      setUnreadCounts(counts);
    };
    if (chats.length) fetchUnread();
  }, [chats, messages]);

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-4">
      {/* Chat List */}
      <div className="w-80 flex flex-col border border-border/50 rounded-xl bg-card overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Live Chats
          </h2>
          <div className="flex items-center gap-1">
            <button onClick={() => setSoundEnabled(!soundEnabled)} className="p-1.5 rounded hover:bg-muted/50 transition-colors" title="Toggle sound">
              <Volume2 className={`h-3.5 w-3.5 ${soundEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
            </button>
            <button onClick={() => setShowQuickReplies(!showQuickReplies)} className="p-1.5 rounded hover:bg-muted/50 transition-colors" title="Quick Replies">
              <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {activeChats.length > 0 && (
            <div className="p-2">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">Active</p>
              {activeChats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChatId(chat.id)}
                  className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                    selectedChatId === chat.id ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground truncate">{chat.guest_name || 'Guest'}</span>
                    {unreadCounts[chat.id] && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full text-[10px] font-bold" style={{ background: '#d5f244', color: '#000' }}>
                        {unreadCounts[chat.id]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{chat.guest_email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">{chat.service_type}</Badge>
                    <span className="text-[10px] text-muted-foreground">{timeAgo(chat.created_at)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
          {closedChats.length > 0 && (
            <div className="p-2 border-t border-border/50">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1">Closed</p>
              {closedChats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChatId(chat.id)}
                  className={`w-full text-left p-3 rounded-lg mb-1 transition-colors opacity-60 ${
                    selectedChatId === chat.id ? 'bg-primary/10' : 'hover:bg-muted/50'
                  }`}
                >
                  <span className="text-sm text-foreground truncate block">{chat.guest_name || 'Guest'}</span>
                  <span className="text-[10px] text-muted-foreground">{timeAgo(chat.created_at)}</span>
                </button>
              ))}
            </div>
          )}
          {chats.length === 0 && (
            <p className="text-sm text-muted-foreground text-center p-8">No chats yet</p>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area / Quick Replies */}
      <div className="flex-1 flex flex-col border border-border/50 rounded-xl bg-card overflow-hidden">
        {showQuickReplies ? (
          /* Quick Replies Manager */
          <div className="flex-1 p-6 overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-foreground">Quick Replies</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowQuickReplies(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-2 mb-4">
              <Input placeholder="#shortcode" value={newShortcode} onChange={e => setNewShortcode(e.target.value)} className="w-32 text-sm" />
              <Input placeholder="Full message" value={newShortcodeMsg} onChange={e => setNewShortcodeMsg(e.target.value)} className="flex-1 text-sm" />
              <Button size="sm" onClick={addQuickReply}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-2">
              {quickReplies.map(qr => (
                <Card key={qr.id} className="p-3 flex items-start justify-between gap-2">
                  <div>
                    <code className="text-xs text-primary">#{qr.shortcode}</code>
                    <p className="text-sm text-muted-foreground mt-1">{qr.message}</p>
                  </div>
                  <button onClick={() => deleteQuickReply(qr.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </Card>
              ))}
              {quickReplies.length === 0 && <p className="text-sm text-muted-foreground">No quick replies yet. Add one above.</p>}
            </div>
          </div>
        ) : selectedChat ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <div>
                <h3 className="text-sm font-semibold text-foreground">{selectedChat.guest_name}</h3>
                <p className="text-xs text-muted-foreground">{selectedChat.guest_email} • {selectedChat.guest_phone || 'No phone'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{selectedChat.service_type}</Badge>
                {selectedChat.status === 'active' && (
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => closeChat(selectedChat.id)}>
                    Close Chat
                  </Button>
                )}
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-2">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${
                      msg.sender === 'admin'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    }`}>
                      <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                      <p className="text-[10px] mt-1 opacity-60">{timeAgo(msg.created_at)}</p>
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
                    <div className="rounded-xl px-3 py-2 text-xs bg-muted text-muted-foreground">
                      Guest is typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            {selectedChat.status === 'active' && (
              <div className="flex items-center gap-2 p-4 border-t border-border/50">
                <Input
                  value={input}
                  onChange={e => { setInput(e.target.value); sendTyping(); }}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message... (use #shortcode for quick replies)"
                  className="flex-1 text-sm"
                  maxLength={1000}
                />
                <Button onClick={sendMessage} disabled={sending || !input.trim()} size="icon">
                  <Send className="h-4 w-4" />
                </Button>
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
    </div>
  );
}
