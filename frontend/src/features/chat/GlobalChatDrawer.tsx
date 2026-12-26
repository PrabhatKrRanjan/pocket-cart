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
          'fixed right-3 z-30 inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-2 rounded-full border border-border-strong bg-surface/95 text-sm font-semibold text-ink shadow-[0_6px_18px_-8px_rgba(23,23,21,0.2)] backdrop-blur-md transition-all hover:border-brand-600 hover:text-brand-600 active:scale-95 sm:right-6 sm:h-11 sm:w-auto sm:px-4',
          isProductPage ? 'bottom-[4.5rem]' : 'bottom-[4.5rem] md:bottom-5',
        )}
      >
        {open ? (
          <XIcon className="h-4.5 w-4.5" weight="bold" />
        ) : (
          <ChatCircleDotsIcon className="h-4.5 w-4.5 text-brand-600" weight="regular" />
        )}
        <span className="hidden sm:inline">{open ? 'Close' : 'Chat'}</span>
      </button>

      {open && (
        <aside
          className={cn(
            'surface-card fixed right-4 z-40 flex max-h-[60dvh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden shadow-xl sm:right-6',
            isProductPage ? 'bottom-[8rem]' : 'bottom-[4.75rem]',
          )}
        >
          <div className="border-b border-border bg-canvas px-4 py-3">
            <h3 className="text-sm font-bold text-ink">Product Discussions</h3>
            <p className="text-xs text-ink-secondary">Live buyer & seller Q&A rooms.</p>
          </div>
          <div className="divide-y divide-border overflow-y-auto">
            {rooms.length === 0 ? (
              <p className="p-5 text-center text-sm text-ink-secondary">
                Open any product page to start chatting with sellers and shoppers.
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
                    className="product-well h-11 w-11 shrink-0 rounded-lg object-contain p-1 mix-blend-multiply"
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
