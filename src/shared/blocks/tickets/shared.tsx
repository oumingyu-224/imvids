'use client';

import { cn } from '@/shared/lib/utils';

/**
 * Shared helpers for ticket UI blocks (user settings page, admin page,
 * floating support widget).
 */

export type TicketStatus = 'open' | 'replied' | 'closed';

export interface TicketRow {
  id: string;
  title: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  latestReply?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
}

export interface TicketMessageRow {
  id: string;
  role: 'user' | 'admin';
  content: string;
  attachments: string[];
  createdAt: string;
  userName: string | null;
  userAvatar: string | null;
}

interface RespJson {
  code: number;
  message: string;
  data?: any;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const json = (await res.json()) as RespJson;
  if (json.code !== 0) {
    throw new Error(json.message || 'Request failed');
  }
  return json.data as T;
}

export const apiGet = <T,>(url: string) => request<T>(url);

export const apiPost = <T,>(url: string, body: unknown) =>
  request<T>(url, { method: 'POST', body: JSON.stringify(body) });

export const apiPatch = <T,>(url: string, body: unknown) =>
  request<T>(url, { method: 'PATCH', body: JSON.stringify(body) });

/** Extract uploaded URLs from uploader items; true while any upload is in flight. */
export function uploaderState(items: { status: string; url?: string }[]) {
  return {
    urls: items
      .filter((i) => i.status === 'uploaded' && i.url)
      .map((i) => i.url!),
    uploading: items.some((i) => i.status === 'uploading'),
  };
}

export function AttachmentGrid({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {urls.map((url, i) => (
        <a
          key={`${url}-${i}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src={url}
            alt=""
            className="border-border size-16 rounded-md border object-cover transition-opacity hover:opacity-80"
          />
        </a>
      ))}
    </div>
  );
}

export const STATUS_BADGE: Record<
  TicketStatus,
  'default' | 'secondary' | 'outline'
> = {
  open: 'default',
  replied: 'secondary',
  closed: 'outline',
};

export function StatusTabs({
  tabs,
  active,
  onChange,
  labels,
  className,
}: {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
  labels: Record<string, string>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'border-border flex gap-1 overflow-x-auto overflow-y-hidden border-b',
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            '-mb-px border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors',
            active === tab
              ? 'border-primary text-foreground'
              : 'text-muted-foreground hover:text-foreground border-transparent'
          )}
        >
          {labels[tab]}
        </button>
      ))}
    </div>
  );
}
