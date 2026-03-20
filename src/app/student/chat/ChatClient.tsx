'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

interface Channel {
  id: string;
  name: string;
  description: string | null;
  group_name: string | null;
  order_index: number | null;
  server_id: string;
}

interface Server {
  id: string;
  name: string;
  type: string;
  school_id: string | null;
  chat_channels: Channel[];
}

interface User {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
}

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
  channel_id: string;
  sender?: User;
}

interface Props {
  servers: Server[];
  currentUser: User;
}

export function ChatClient({ servers, currentUser }: Props) {
  const [activeServerId, setActiveServerId] = useState<string>(servers[0]?.id ?? '');
  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeServer = servers.find(s => s.id === activeServerId);
  const channels = activeServer?.chat_channels?.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)) ?? [];

  // Set first channel when server changes
  useEffect(() => {
    if (channels.length > 0 && !channels.find(c => c.id === activeChannelId)) {
      setActiveChannelId(channels[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeServerId, channels]);

  // Load messages when channel changes
  useEffect(() => {
    if (!activeChannelId) return;

    const supabase = createClient();

    // Initial load
    supabase
      .from('chat_messages')
      .select('*, sender:users(id, full_name, email, role)')
      .eq('channel_id', activeChannelId)
      .order('created_at', { ascending: true })
      .limit(50)
      .then(({ data }) => {
        if (data) setMessages(data);
      });

    // Realtime subscription
    const channel = supabase
      .channel(`chat:${activeChannelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `channel_id=eq.${activeChannelId}`,
        },
        async (payload) => {
          // Fetch sender info
          const { data: sender } = await supabase
            .from('users')
            .select('id, full_name, email, role')
            .eq('id', payload.new.sender_id)
            .single();

          setMessages(prev => [...prev, { ...payload.new as Message, sender: sender ?? undefined }]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChannelId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || !activeChannelId) return;

    setLoading(true);
    const supabase = createClient();
    await supabase.from('chat_messages').insert({
      channel_id: activeChannelId,
      sender_id: currentUser.id,
      content: input.trim(),
    });

    setInput('');
    setLoading(false);
  }

  const activeChannel = channels.find(c => c.id === activeChannelId);

  // Group channels by group_name
  const groupedChannels = channels.reduce<Record<string, Channel[]>>((acc, ch) => {
    const group = ch.group_name ?? 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(ch);
    return acc;
  }, {});

  return (
    <div className="flex h-screen">
      {/* Server List */}
      <div className="w-14 bg-[#0A0A0A] border-r border-[rgba(201,168,76,0.18)] flex flex-col items-center py-4 gap-3 flex-shrink-0">
        {servers.map(server => (
          <button
            key={server.id}
            onClick={() => setActiveServerId(server.id)}
            className={`w-10 h-10 flex items-center justify-center text-xs font-cinzel font-bold transition-all ${
              activeServerId === server.id
                ? 'bg-[#C9A84C] text-[#0A0A0A]'
                : 'bg-[#181818] border border-[rgba(201,168,76,0.18)] text-[#C9A84C] hover:border-[rgba(201,168,76,0.45)]'
            }`}
            title={server.name}
          >
            {server.name[0]}
          </button>
        ))}
      </div>

      {/* Channel List */}
      <div className="w-52 bg-[#141414] border-r border-[rgba(201,168,76,0.18)] flex flex-col flex-shrink-0">
        <div className="px-4 py-4 border-b border-[rgba(201,168,76,0.18)]">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#F8F6F0] truncate">
            {activeServer?.name}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {Object.entries(groupedChannels).map(([group, groupChannels]) => (
            <div key={group} className="mb-3">
              <p className="font-cinzel text-xs tracking-widest uppercase text-[#7A6230] px-4 py-1">
                {group}
              </p>
              {groupChannels.map(ch => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChannelId(ch.id)}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors text-left ${
                    activeChannelId === ch.id
                      ? 'bg-[rgba(201,168,76,0.08)] text-[#C9A84C]'
                      : 'text-[#C8C4B8] hover:text-[#F8F6F0] hover:bg-[rgba(201,168,76,0.04)]'
                  }`}
                >
                  <span className="text-[#7A6230]">#</span>
                  {ch.name}
                </button>
              ))}
            </div>
          ))}

          {channels.length === 0 && (
            <p className="text-xs text-[#7A6230] px-4 py-2">No channels yet</p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.18)] flex items-center gap-2">
          <span className="text-[#7A6230]">#</span>
          <h2 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0]">
            {activeChannel?.name ?? 'Select a channel'}
          </h2>
          {activeChannel?.description && (
            <span className="text-xs text-[#C8C4B8] ml-3 border-l border-[rgba(201,168,76,0.18)] pl-3">
              {activeChannel.description}
            </span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-2">
                Welcome to #{activeChannel?.name}
              </p>
              <p className="text-sm text-[#C8C4B8]">Be the first to say something</p>
            </div>
          )}

          {messages.map((msg, i) => {
            const isOwn = msg.sender_id === currentUser.id;
            const showAvatar = i === 0 || messages[i - 1]?.sender_id !== msg.sender_id;

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${showAvatar ? 'mt-4' : 'mt-0.5'}`}
              >
                {showAvatar ? (
                  <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center text-xs font-cinzel font-bold ${
                    isOwn
                      ? 'bg-[rgba(201,168,76,0.2)] border border-[rgba(201,168,76,0.4)] text-[#C9A84C]'
                      : 'bg-[#181818] border border-[rgba(201,168,76,0.18)] text-[#C8C4B8]'
                  }`}>
                    {(msg.sender?.full_name ?? msg.sender?.email ?? '?')[0].toUpperCase()}
                  </div>
                ) : (
                  <div className="w-8 flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  {showAvatar && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className={`text-sm font-medium ${isOwn ? 'text-[#C9A84C]' : 'text-[#F8F6F0]'}`}>
                        {msg.sender?.full_name ?? msg.sender?.email ?? 'Unknown'}
                      </span>
                      {msg.sender?.role && msg.sender.role !== 'student' && (
                        <span className="text-xs font-cinzel tracking-wider text-[#7A6230] uppercase">
                          {msg.sender.role}
                        </span>
                      )}
                      <span className="text-xs text-[#7A6230]">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}
                  <p className="text-sm text-[#C8C4B8] break-words">{msg.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-[rgba(201,168,76,0.18)]">
          <form onSubmit={sendMessage} className="flex gap-3">
            <input
              className="flex-1 bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors"
              placeholder={activeChannelId ? `Message #${activeChannel?.name}` : 'Select a channel'}
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={!activeChannelId}
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              disabled={!input.trim() || !activeChannelId}
            >
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
