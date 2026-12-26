import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import { ChatCircleDotsIcon, PaperPlaneRightIcon, SealCheckIcon } from '@phosphor-icons/react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { env } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';
import {
  useGetProductChatQuery,
  useSendChatMessageMutation,
  type ChatMessage,
} from '@/features/chat/chatApi';
import { notify } from '@/features/notifications/notificationsSlice';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

export interface ProductChatPanelProps {
  readonly productId: string;
  readonly productTitle: string;
}

const QUICK_PROMPTS = [
  'Is express delivery available?',
  'Is this 100% authentic with warranty?',
  'What is the return / replacement policy?',
];

export function ProductChatPanel({ productId, productTitle }: ProductChatPanelProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);

  const { data } = useGetProductChatQuery(productId);
  const [sendChat, { isLoading: isSending }] = useSendChatMessageMutation();
  const [draft, setDraft] = useState('');
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (data?.data) {
      setLiveMessages(data.data);
    }
  }, [data]);

  useEffect(() => {
    const socket = io(env.socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
    socketRef.current = socket;
    socket.emit('chat:join', productId);

    socket.on('chat:message', (incoming: ChatMessage) => {
      if (incoming.productId !== productId) return;
      setLiveMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
      );
    });

    socket.on('chat:typing', (payload: { userName?: string; typing?: boolean }) => {
      setTypingUser(payload?.typing ? (payload.userName ?? 'Someone') : null);
    });

    return () => {
      socket.emit('chat:leave', productId);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [productId]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [liveMessages.length]);

  const sendText = async (text: string) => {
    if (!token) {
      dispatch(notify('info', 'Sign in to join the live product chat.'));
      navigate(ROUTES.login);
      return;
    }
    const clean = text.trim();
    if (!clean) return;
    setDraft('');
    socketRef.current?.emit('chat:typing', { productId, userName: user?.name, typing: false });
    const res = await sendChat({ productId, message: clean });
    if ('data' in res && res.data?.data) {
      const { message, reply } = res.data.data;
      setLiveMessages((prev) => {
        const next = [...prev];
        if (!next.some((m) => m.id === message.id)) next.push(message);
        if (reply && !next.some((m) => m.id === reply.id)) next.push(reply);
        return next;
      });
    }
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    void sendText(draft);
  };

  return (
    <section id="chat" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-ink">
            <ChatCircleDotsIcon className="h-5.5 w-5.5 text-brand-600" weight="duotone" />
            Live Seller & Shopper Chat
          </h2>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Ask real-time questions about <strong className="text-ink">{productTitle}</strong>.
          </p>
        </div>
        <Badge tone="success">Live Room</Badge>
      </div>

      <Card className="overflow-hidden">
        <div className="max-h-[360px] min-h-[220px] space-y-3 overflow-y-auto bg-canvas/50 p-4 sm:p-5">
          {liveMessages.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-secondary">{MESSAGES.empty.chat}</p>
          ) : (
            liveMessages.map((msg) => {
              const isMine = Boolean(user?.id && msg.senderId === user.id);
              const isSeller = msg.senderRole === 'SELLER' || msg.senderRole === 'SUPPORT';
              return (
                <div
                  key={msg.id}
                  className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-ink">{msg.senderName}</span>
                    {isSeller && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                        <SealCheckIcon className="h-3 w-3" weight="fill" />
                        {msg.senderRole}
                      </span>
                    )}
                    <span className="font-mono text-ink-muted">{formatDateTime(msg.createdAt)}</span>
                  </div>
                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[70%]',
                      isMine
                        ? 'rounded-br-sm bg-ink text-white'
                        : isSeller
                          ? 'rounded-bl-sm border border-emerald-200 bg-emerald-50 text-ink'
                          : 'rounded-bl-sm border border-border bg-surface text-ink',
                    )}
                  >
                    {msg.message}
                  </div>
                </div>
              );
            })
          )}
          {typingUser && (
            <p className="text-xs italic text-ink-muted">{typingUser} is typing...</p>
          )}
          <div ref={listEndRef} />
        </div>

        <div className="border-t border-border bg-surface p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendText(prompt)}
                className="cursor-pointer rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brand-600 hover:text-brand-700"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(ev) => {
                setDraft(ev.target.value);
                socketRef.current?.emit('chat:typing', {
                  productId,
                  userName: user?.name ?? 'Shopper',
                  typing: ev.target.value.length > 0,
                });
              }}
              placeholder={
                token
                  ? 'Ask about warranty, delivery ETA, sizing, or availability...'
                  : 'Sign in to ask a question in real time...'
              }
              className="h-11 flex-1 rounded-lg border border-border-strong bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-brand-600 focus:outline-none"
            />
            <Button type="submit" variant="brand" size="md" isLoading={isSending} className="h-11">
              <PaperPlaneRightIcon className="h-4 w-4" weight="fill" />
              Send
            </Button>
          </form>
        </div>
      </Card>
    </section>
  );
}
