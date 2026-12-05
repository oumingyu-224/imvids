'use client';

import { useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Link } from '@/core/i18n/navigation';
import { ImageUploader } from '@/shared/blocks/common/image-uploader';
import {
  apiPost,
  uploaderState,
} from '@/shared/blocks/tickets/shared';
import { Button } from '@/shared/components/ui/button';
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
import { useSession } from '@/core/auth/client';

/**
 * Floating support button (bottom-right) that opens a quick ticket form.
 * Drop into any layout: <SupportWidget />
 *
 * Requires login — unauthenticated users get a sign-in prompt instead.
 */
export function SupportWidget() {
  const t = useTranslations('settings.tickets.support');
  const statusT = (key: string) => t.raw(key) as string;
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploaderKey, setUploaderKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!title.trim() || !content.trim()) {
      toast.error(statusT('required'));
      return;
    }
    setSubmitting(true);
    try {
      await apiPost('/api/tickets', { title, content, attachments });
      toast.success(statusT('success'));
      setOpen(false);
      setTitle('');
      setContent('');
      setAttachments([]);
      setUploaderKey((k) => k + 1);
    } catch (e: any) {
      toast.error(e?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        aria-label={statusT('open_label')}
        onClick={() => setOpen(true)}
        className="bg-[linear-gradient(135deg,#f0c46a_0%,#ddb04f_100%)] inline-flex size-11 items-center justify-center rounded-xl text-[#2b2410] shadow-[0_12px_24px_rgba(23,115,234,0.22)] transition-transform hover:-translate-y-0.5"
      >
        <LifeBuoy className="size-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{statusT('title')}</DialogTitle>
            <DialogDescription>{statusT('description')}</DialogDescription>
          </DialogHeader>

          {!isPending && !session?.user ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <p className="text-muted-foreground text-sm">
                {statusT('sign_in_notice')}
              </p>
              <Link
                href="/sign-in"
                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium"
              >
                {statusT('sign_in')}
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="support-title">
                    {statusT('title_label')}
                  </Label>
                  <Input
                    id="support-title"
                    value={title}
                    maxLength={200}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={statusT('title_placeholder')}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="support-content">
                    {statusT('content_label')}
                  </Label>
                  <Textarea
                    id="support-content"
                    value={content}
                    maxLength={5000}
                    rows={5}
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
                <p className="text-muted-foreground text-xs">
                  {statusT('track_hint_prefix')}{' '}
                  <Link
                    href="/settings/tickets"
                    className="hover:text-foreground underline"
                    onClick={() => setOpen(false)}
                  >
                    {statusT('track_hint_link')}
                  </Link>
                </p>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  {statusT('cancel')}
                </Button>
                <Button type="submit" disabled={submitting || uploading}>
                  {submitting ? statusT('submitting') : statusT('submit')}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
