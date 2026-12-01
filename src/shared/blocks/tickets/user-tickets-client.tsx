'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Plus, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { ImageUploader } from '@/shared/blocks/common/image-uploader';
import {
  apiGet,
  apiPatch,
  apiPost,
  STATUS_BADGE,
  uploaderState,
  type TicketMessageRow,
  type TicketRow,
} from '@/shared/blocks/tickets/shared';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent } from '@/shared/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Textarea } from '@/shared/components/ui/textarea';
import { cn } from '@/shared/lib/utils';

const PAGE_SIZE = 20;

function AttachmentGridLocal({ urls }: { urls: string[] }) {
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

export function UserTicketsClient() {
  const t = useTranslations('settings.tickets');
  const statusT = (key: string) => t.raw(key) as string;

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [rows, setRows] = useState<TicketRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Detail dialog
  const [activeTicket, setActiveTicket] = useState<TicketRow | null>(null);
  const [messages, setMessages] = useState<TicketMessageRow[]>([]);
  const [reply, setReply] = useState('');
  const [replyAttachments, setReplyAttachments] = useState<string[]>([]);
  const [replyUploading, setReplyUploading] = useState(false);
  const [replyUploaderKey, setReplyUploaderKey] = useState(0);
  const [replying, setReplying] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const refreshList = useCallback(
    async (p: number, kw: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(p),
          pageSize: String(PAGE_SIZE),
        });
        if (kw) params.set('keyword', kw);
        const data = await apiGet<{ items: TicketRow[]; total: number }>(
          `/api/tickets?${params}`
        );
        setRows(data.items || []);
        setTotal(data.total || 0);
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    refreshList(page, debouncedSearch);
  }, [page, debouncedSearch, refreshList]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  async function openDetail(row: TicketRow) {
    try {
      const data = await apiGet<{
        ticket: TicketRow;
        messages: TicketMessageRow[];
      }>(`/api/tickets/${row.id}`);
      setActiveTicket(data.ticket);
      setMessages(data.messages);
      setReply('');
      setReplyAttachments([]);
      setReplyUploaderKey((k) => k + 1);
    } catch (e: any) {
      toast.error(e?.message || 'Failed');
    }
  }

  async function submitCreate() {
    if (!title.trim() || !content.trim()) {
      toast.error(statusT('required'));
      return;
    }
    setSubmitting(true);
    try {
      await apiPost('/api/tickets', { title, content, attachments });
      toast.success(statusT('create_success'));
      setCreateOpen(false);
      setTitle('');
      setContent('');
      setAttachments([]);
      setUploaderKey((k) => k + 1);
      setPage(1);
      refreshList(1, debouncedSearch);
    } catch (e: any) {
      toast.error(e?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReply() {
    if (!activeTicket || !reply.trim()) return;
    setReplying(true);
    try {
      await apiPost(`/api/tickets/${activeTicket.id}`, {
        content: reply,
        attachments: replyAttachments,
      });
      setReply('');
      await openDetail(activeTicket);
      refreshList(page, debouncedSearch);
    } catch (e: any) {
      toast.error(e?.message || 'Failed');
    } finally {
      setReplying(false);
    }
  }

  async function closeTicket() {
    if (!activeTicket) return;
    try {
      await apiPatch(`/api/tickets/${activeTicket.id}`, { status: 'closed' });
      toast.success(statusT('close_success'));
      setActiveTicket(null);
      refreshList(page, debouncedSearch);
    } catch (e: any) {
      toast.error(e?.message || 'Failed');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{statusT('title')}</h1>
          <p className="text-muted-foreground">{statusT('description')}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="size-4" />
          {statusT('create_button')}
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={statusT('search_placeholder')}
              className="max-w-xs"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => refreshList(page, debouncedSearch)}
              disabled={loading}
            >
              <RefreshCw className={cn('size-4', loading && 'animate-spin')} />
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground border-b text-left">
                  <th className="w-[160px] px-3 py-2 font-medium">
                    {statusT('created_col')}
                  </th>
                  <th className="px-3 py-2 font-medium">{statusT('title_col')}</th>
                  <th className="px-3 py-2 font-medium">
                    {statusT('latest_reply_col')}
                  </th>
                  <th className="w-[160px] px-3 py-2 font-medium">
                    {statusT('updated_col')}
                  </th>
                  <th className="w-[120px] px-3 py-2 font-medium">
                    {statusT('status_col')}
                  </th>
                  <th className="w-[80px] px-3 py-2 font-medium">
                    {statusT('actions_col')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-muted-foreground px-3 py-8 text-center"
                    >
                      {statusT('empty')}
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className="border-b last:border-b-0">
                      <td className="text-muted-foreground px-3 py-3">
                        {new Date(r.createdAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          className="text-left font-medium hover:underline"
                          onClick={() => openDetail(r)}
                        >
                          {r.title}
                        </button>
                      </td>
                      <td className="text-muted-foreground block max-w-[280px] truncate px-3 py-3">
                        {r.latestReply || '—'}
                      </td>
                      <td className="text-muted-foreground px-3 py-3">
                        {new Date(r.updatedAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-3">
                        <Badge variant={STATUS_BADGE[r.status]}>
                          {statusT(`status_${r.status}`)}
                        </Badge>
                      </td>
                      <td className="px-3 py-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => openDetail(r)}
                        >
                          <MessageSquare className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {statusT('prev_page')}
              </Button>
              <span className="text-muted-foreground text-sm">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {statusT('next_page')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{statusT('create_title')}</DialogTitle>
            <DialogDescription>
              {statusT('create_description')}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCreate();
            }}
          >
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="ticket-title">{statusT('title_label')}</Label>
                <Input
                  id="ticket-title"
                  value={title}
                  maxLength={200}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={statusT('title_placeholder')}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ticket-content">
                  {statusT('content_label')}
                </Label>
                <Textarea
                  id="ticket-content"
                  value={content}
                  maxLength={5000}
                  rows={6}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={statusT('content_placeholder')}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{statusT('attachments_label')}</Label>
                <ImageUploader
                  key={uploaderKey}
                  allowMultiple
                  maxImages={9}
                  onChange={(items) => {
                    const { urls, uploading: busy } = uploaderState(items);
                    setAttachments(urls);
                    setUploading(busy);
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                {statusT('cancel')}
              </Button>
              <Button type="submit" disabled={submitting || uploading}>
                {submitting ? statusT('creating') : statusT('create_submit')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog
        open={!!activeTicket}
        onOpenChange={(v) => !v && setActiveTicket(null)}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {activeTicket?.title}
              {activeTicket && (
                <Badge variant={STATUS_BADGE[activeTicket.status]}>
                  {statusT(`status_${activeTicket.status}`)}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          <div className="max-h-[50vh] space-y-3 overflow-y-auto py-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'rounded-lg p-3 text-sm',
                  msg.role === 'admin' ? 'bg-primary/10 mr-8' : 'bg-muted ml-8'
                )}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium">
                    {msg.role === 'user' && (
                      <Avatar className="size-5">
                        <AvatarImage src={msg.userAvatar || undefined} />
                        <AvatarFallback className="text-[10px]">
                          {(msg.userName || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    {msg.role === 'admin'
                      ? statusT('support_team')
                      : msg.userName || statusT('you')}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <AttachmentGridLocal urls={msg.attachments} />
              </div>
            ))}
          </div>

          {activeTicket?.status !== 'closed' ? (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submitReply();
              }}
            >
              <Textarea
                value={reply}
                maxLength={5000}
                rows={3}
                onChange={(e) => setReply(e.target.value)}
                placeholder={statusT('reply_placeholder')}
              />
              <ImageUploader
                key={replyUploaderKey}
                allowMultiple
                maxImages={9}
                onChange={(items) => {
                  const { urls, uploading: busy } = uploaderState(items);
                  setReplyAttachments(urls);
                  setReplyUploading(busy);
                }}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeTicket}>
                  {statusT('close_ticket')}
                </Button>
                <Button
                  type="submit"
                  disabled={replying || replyUploading || !reply.trim()}
                >
                  {replying ? statusT('replying') : statusT('reply_submit')}
                </Button>
              </DialogFooter>
            </form>
          ) : (
            <p className="text-muted-foreground text-sm">
              {statusT('closed_notice')}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
