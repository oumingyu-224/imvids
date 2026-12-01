import { getUserInfo } from '@/shared/models/user';
import { respData, respErr } from '@/shared/lib/resp';
import {
  addMessage,
  getTicketById,
  getTicketMessages,
  sanitizeAttachments,
  updateTicketStatus,
} from '@/shared/services/tickets';

async function getOwnedTicket(id: string, userId: string) {
  const row = await getTicketById(id);
  if (!row || row.userId !== userId) return null;
  return row;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }
    const { id } = await params;
    const row = await getOwnedTicket(id, user.id);
    if (!row) return respErr('Ticket not found');

    const messages = await getTicketMessages(id);
    return respData({ ticket: row, messages });
  } catch (error: any) {
    console.error('get ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}

// User reply — re-opens the ticket for admin attention
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }
    const { id } = await params;
    const row = await getOwnedTicket(id, user.id);
    if (!row) return respErr('Ticket not found');
    if (row.status === 'closed') return respErr('Ticket is closed');

    const body = await req.json().catch(() => ({}));
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!content) return respErr('Content is required');
    if (content.length > 5000) return respErr('Content is too long');

    const attachments = sanitizeAttachments(body.attachments);
    if (attachments === null) return respErr('Invalid attachments');

    const message = await addMessage({
      ticketId: id,
      userId: user.id,
      role: 'user',
      content,
      attachments,
    });
    return respData(message);
  } catch (error: any) {
    console.error('reply ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}

// Owner may close their own ticket
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }
    const { id } = await params;
    const row = await getOwnedTicket(id, user.id);
    if (!row) return respErr('Ticket not found');

    const body = await req.json().catch(() => ({}));
    const status = body?.status;
    if (status !== 'closed') return respErr('Only closing is allowed here');

    const updated = await updateTicketStatus(id, 'closed');
    return respData(updated);
  } catch (error: any) {
    console.error('update ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}
