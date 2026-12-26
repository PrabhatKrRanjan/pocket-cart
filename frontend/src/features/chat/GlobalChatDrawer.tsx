import { useState } from 'react';
import { Link, useMatch } from 'react-router-dom';
import { ChatCircleDotsIcon, XIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import { useGetChatRoomsQuery } from '@/features/chat/chatApi';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

export function GlobalChatDrawer() {
  const [open, setOpen] = useState(false);
  const isProductPage = Boolean(useMatch('/products/:slug'));
  const { data } = useGetChatRoomsQuery(undefined, { skip: !open });
  const rooms = data?.data ?? [];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open product chats"
        className={cn(
          'chat-fab fixed right-4 z-30 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(16,24,40,0.45)] transition-all hover:bg-brand-600 active:scale-95 sm:right-6 sm:px-5',
          isProductPage ? 'bottom-[8.25rem] sm:bottom-[6.5rem]' : 'bottom-6',
        )}
      >
        {open ? (
          <XIcon className="h-4.5 w-4.5" weight="bold" />
        ) : (
          <ChatCircleDotsIcon className="h-4.5 w-4.5" weight="fill" />
        )}
        <span className="hidden sm:inline">{open ? 'Close chat' : 'Live Chat'}</span>
      </button>

      {open && (
        <aside
          className={cn(
            'ceramic-card fixed right-4 z-40 flex max-h-[60dvh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden shadow-2xl sm:right-6',
            isProductPage ? 'bottom-[11.5rem] sm:bottom-[10rem]' : 'bottom-20',
          )}
        >
          <div className="border-b border-border bg-ink px-4 py-3 text-white">
            <h3 className="text-sm font-bold">Product Discussions</h3>
            <p className="text-xs text-white/75">Jump into a live buyer & seller chat room.</p>
          </div>
          <div className="divide-y divide-border overflow-y-auto">
            {rooms.length === 0 ? (
              <p className="p-5 text-center text-sm text-ink-secondary">
                Open any product page to start chatting with verified sellers and shoppers.
              </p>
            ) : (
              rooms.map((room) => (
                <Link
                  key={room.productId}
                  to={`${ROUTES.product(room.slug)}#chat`}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 p-3.5 transition-colors hover:bg-surface-subtle"
                >
                  <img
                    src={room.thumbnail}
                    alt={room.title}
                    className="h-11 w-11 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">{room.title}</p>
                      <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                        {formatDateTime(room.lastAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-secondary">
                      <span className="font-medium text-ink">{room.lastSender}:</span> {room.lastMessage}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </aside>
      )}
    </>
  );
}
