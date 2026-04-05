import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Loader2, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useChatSettings } from '@/hooks/useChatSettings';
import { toast } from 'sonner';

const CHAT_ID_KEY = 'websiy_chat_id';
const CHAT_STATUS_KEY = 'websiy_chat_status';

type ChatMessage = {
  id: string;
  chat_id: string;
  sender: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type ChatState = 'closed' | 'form' | 'chat' | 'minimized';

const LiveChat = () => {
  const location = useLocation();
  const { settings, departments } = useChatSettings();
  const [state, setState] = useState<ChatState>('closed');
  const isAdminOrClient = location.pathname.startsWith('/admin') || location.pathname.startsWith('/client');

  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [submittingForm, setSubmittingForm] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const previewTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const themeColor = settings?.theme_color || '#d5f244';
  const buttonPosition = settings?.button_position || 'right';
  const positionClass = buttonPosition === 'left' ? 'left-3 sm:left-6' : 'right-3 sm:right-6';

  // Restore session
  useEffect(() => {
    const savedId = localStorage.getItem(CHAT_ID_KEY);
    const savedStatus = localStorage.getItem(CHAT_STATUS_KEY);
    if (savedId && savedStatus === 'active') {
      setChatId(savedId);
      setState('chat');
    }
  }, []);

  useEffect(() => {
    if (state === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [state]);

  useEffect(() => {
    if (!chatId) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
    };
    fetchMessages();
  }, [chatId]);

  useEffect(() => {
    if (!chatId) return;
    const channel = supabase
      .channel(`chat-${chatId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `chat_id=eq.${chatId}`,
      }, (payload) => {
        const newMsg = payload.new as ChatMessage;
        setMessages(prev => prev.some(m => m.id === newMsg.id) ? prev : [...prev, newMsg]);
        if (newMsg.sender === 'admin') {
          setState(currentState => {
            if (currentState === 'minimized') {
              setUnreadCount(c => c + 1);
              setPreviewMessage(newMsg.message.slice(0, 100));
              if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
              previewTimeoutRef.current = setTimeout(() => setPreviewMessage(null), 3000);
            }
            return currentState;
          });
        }
      })
      .on('broadcast', { event: 'typing' }, (payload) => {
        if (payload.payload?.sender === 'admin') {
          setTyping(true);
          setTimeout(() => setTyping(false), 2000);
        }
      })
      .subscribe();
    channelRef.current = channel;

    const chatChannel = supabase
      .channel(`chat-status-${chatId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chats', filter: `id=eq.${chatId}` }, (payload) => {
        if ((payload.new as any).status === 'closed') {
          localStorage.setItem(CHAT_STATUS_KEY, 'closed');
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); supabase.removeChannel(chatChannel); };
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    return () => { if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current); };
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prechatFields = settings?.prechat_fields || [];
    const requiredFields = prechatFields.filter(f => f.required);
    for (const field of requiredFields) {
      if (!formData[field.id]?.trim()) {
        toast.error(`${field.label} is required.`);
        return;
      }
    }
    setSubmittingForm(true);

    const insertData: any = {
      guest_name: (formData['name'] || '').trim().slice(0, 100),
      guest_email: (formData['email'] || '').trim().slice(0, 255),
      guest_phone: (formData['phone'] || '').trim().slice(0, 20),
      service_type: formData['service_type'] || 'Other',
    };
    if (selectedDepartment) {
      insertData.department_id = selectedDepartment;
    }

    const { data, error } = await supabase.from('chats').insert(insertData).select('id').single();
    if (error || !data) {
      toast.error('Failed to start chat.');
      setSubmittingForm(false);
      return;
    }

    setChatId(data.id);
    localStorage.setItem(CHAT_ID_KEY, data.id);
    localStorage.setItem(CHAT_STATUS_KEY, 'active');

    if (settings?.welcome_message) {
      await supabase.from('chat_messages').insert({ chat_id: data.id, sender: 'admin', message: settings.welcome_message });
    }

    const msgField = formData['message']?.trim();
    if (msgField) {
      await supabase.from('chat_messages').insert({ chat_id: data.id, sender: 'guest', message: msgField.slice(0, 1000) });
    }

    setState('chat');
    setSubmittingForm(false);
  };

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !chatId || sending) return;
    const msg = input.trim().slice(0, 1000);
    setInput('');
    setSending(true);
    await supabase.from('chat_messages').insert({ chat_id: chatId, sender: 'guest', message: msg });
    setSending(false);
  }, [input, chatId, sending]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const sendTyping = useCallback(() => {
    if (!channelRef.current) return;
    channelRef.current.send({ type: 'broadcast', event: 'typing', payload: { sender: 'guest' } });
  }, []);

  const timeAgo = (ts: string) => {
    const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
    if (diff < 60) return 'now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleMinimize = () => setState('minimized');
  const handleRestore = () => { setState('chat'); setUnreadCount(0); setPreviewMessage(null); if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current); };

  if (isAdminOrClient) return null;
  if (settings && !settings.chat_enabled) {
    return (
      <button
        onClick={() => toast.info(settings.offline_message)}
        className={`fixed bottom-3 sm:bottom-6 ${positionClass} z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110`}
        style={{ background: themeColor, color: '#000' }}
        aria-label="Chat offline"
      >
        <MessageSquare className="h-6 w-6" />
      </button>
    );
  }

  if (state === 'closed') {
    return (
      <button
        onClick={() => setState(settings?.prechat_enabled !== false ? 'form' : 'chat')}
        className={`fixed bottom-3 sm:bottom-6 ${positionClass} z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110`}
        style={{ background: themeColor, color: '#000' }}
        aria-label="Open Live Chat"
      >
        <MessageSquare className="h-6 w-6" />
      </button>
    );
  }

  if (state === 'minimized') {
    return (
      <div className={`fixed bottom-3 sm:bottom-6 ${positionClass} z-50`}>
        {previewMessage && (
          <div className="absolute bottom-16 right-0 w-64 rounded-xl p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300"
            style={{ background: '#111', border: `1px solid ${themeColor}`, color: '#fff' }}>
            <p className="text-[10px] font-semibold mb-1" style={{ color: themeColor }}>Support</p>
            <p className="text-xs text-gray-300 line-clamp-2">{previewMessage}</p>
          </div>
        )}
        <button onClick={handleRestore}
          className="relative flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110"
          style={{ background: themeColor, color: '#000' }} aria-label="Restore Chat">
          <MessageSquare className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white px-1">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    );
  }

  const prechatFields = (settings?.prechat_fields || []).sort((a, b) => a.order - b.order);

  return (
    <div className={`fixed bottom-3 sm:bottom-6 ${positionClass} z-50 flex flex-col rounded-2xl shadow-2xl overflow-hidden w-[calc(100vw-1.5rem)] sm:w-[360px] max-h-[90vh] sm:max-h-[520px]`}
      style={{ background: '#111', border: '1px solid #333' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ background: '#000', borderBottom: '1px solid #333' }}>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" style={{ color: themeColor }} />
          <span className="text-sm font-semibold text-white">Live Chat</span>
          {state === 'chat' && <span className="ml-1 h-2 w-2 rounded-full bg-green-500 animate-pulse" />}
        </div>
        <div className="flex items-center gap-1">
          {state === 'chat' && chatId && (
            <button onClick={handleMinimize} className="text-gray-400 hover:text-white transition-colors p-1" aria-label="Minimize chat">
              <Minus className="h-4 w-4" />
            </button>
          )}
          <button onClick={() => setState('closed')} className="text-gray-400 hover:text-white transition-colors p-1">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {state === 'form' ? (
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-auto p-4 space-y-3">
          <p className="text-xs text-gray-400">Fill in your details to start chatting with us.</p>
          {prechatFields.map(field => {
            if (field.type === 'dropdown') {
              return (
                <select key={field.id} value={formData[field.id] || ''}
                  onChange={e => setFormData(p => ({ ...p, [field.id]: e.target.value }))}
                  className="w-full rounded-md border border-gray-700 bg-black/50 px-3 py-2 text-sm text-white min-h-[44px]"
                  required={field.required}>
                  <option value="">{field.placeholder}</option>
                  {(field.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              );
            }
            if (field.type === 'textarea') {
              return (
                <Textarea key={field.id} placeholder={field.placeholder} value={formData[field.id] || ''}
                  onChange={e => setFormData(p => ({ ...p, [field.id]: e.target.value }))}
                  className="bg-black/50 border-gray-700 text-white text-sm placeholder:text-gray-500 min-h-[60px]"
                  maxLength={1000} required={field.required} />
              );
            }
            return (
              <Input key={field.id} type={field.type} placeholder={`${field.placeholder}${field.required ? ' *' : ''}`}
                value={formData[field.id] || ''}
                onChange={e => setFormData(p => ({ ...p, [field.id]: e.target.value }))}
                className="bg-black/50 border-gray-700 text-white text-sm placeholder:text-gray-500 min-h-[44px]"
                maxLength={255} required={field.required} />
            );
          })}
          {settings?.departments_enabled && departments.length > 0 && (
            <select value={selectedDepartment}
              onChange={e => setSelectedDepartment(e.target.value)}
              className="w-full rounded-md border border-gray-700 bg-black/50 px-3 py-2 text-sm text-white min-h-[44px]">
              <option value="">Choose Department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          )}
          <Button type="submit" disabled={submittingForm} className="w-full text-sm font-medium min-h-[44px]"
            style={{ background: themeColor, color: '#000' }}>
            {submittingForm ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Start Chat'}
          </Button>
        </form>
      ) : (
        <>
          <div className="flex-1 overflow-auto p-3 space-y-2" style={{ minHeight: '200px' }}>
            {messages.length === 0 && <p className="text-xs text-gray-500 text-center mt-8">No messages yet. Say hello!</p>}
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'guest' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[80%] sm:max-w-[75%] rounded-xl px-3 py-2 text-sm"
                  style={{ background: msg.sender === 'guest' ? themeColor : '#222', color: msg.sender === 'guest' ? '#000' : '#fff' }}>
                  <p className="break-words whitespace-pre-wrap">{msg.message}</p>
                  <p className="text-[10px] mt-1 opacity-60">{timeAgo(msg.created_at)}</p>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#222', color: '#aaa' }}>Admin is typing...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex items-center gap-2 p-3" style={{ borderTop: '1px solid #333' }}>
            <Input ref={inputRef} value={input}
              onChange={e => { setInput(e.target.value); sendTyping(); }}
              onKeyDown={handleKeyDown} placeholder="Type a message..."
              className="flex-1 bg-black/50 border-gray-700 text-white text-sm placeholder:text-gray-500 min-h-[44px]"
              maxLength={1000} autoFocus />
            <button onClick={sendMessage} disabled={sending || !input.trim()}
              className="flex h-11 w-11 items-center justify-center rounded-lg transition-colors disabled:opacity-40"
              style={{ background: themeColor, color: '#000' }}>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default LiveChat;
