import { getUserInfo } from '@/shared/models/user';
import { respData, respErr } from '@/shared/lib/resp';
import {
  createTicket,
  isRateLimited,
  listUserTickets,
  sanitizeAttachments,
  VALID_TICKET_STATUSES,
  type TicketStatus,
} from '@/shared/services/tickets';

export async function GET(req: Request) {
  try {
    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get('pageSize') || '20'))
    );
    const status = searchParams.get('status') as TicketStatus | null;
    const search = searchParams.get('keyword') || undefined;

    const { items, total } = await listUserTickets({
      userId: user.id,
      page,
      pageSize,
      status: status && VALID_TICKET_STATUSES.includes(status) ? status : undefined,
      search,
    });
    return respData({ items, total });
  } catch (error: any) {
    console.error('list tickets failed:', error);
    return respErr(error.message || 'Internal error');
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }

    // Prevent ticket spam: at most one creation per 30s per user
    if (isRateLimited(`ticket-create:${user.id}`, 30_000)) {
      return respErr('Please wait a moment before creating another ticket');
    }

    const body = await req.json().catch(() => ({}));
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!title || !content) return respErr('Title and content are required');
    if (title.length > 200) return respErr('Title is too long');
    if (content.length > 5000) return respErr('Content is too long');

    const attachments = sanitizeAttachments(body.attachments);
    if (attachments === null) return respErr('Invalid attachments');

    const row = await createTicket({
      userId: user.id,
      title,
      content,
      attachments,
    });
    return respData(row);
  } catch (error: any) {
    console.error('create ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}
