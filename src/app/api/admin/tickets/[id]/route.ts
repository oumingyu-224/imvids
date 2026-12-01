import { PERMISSIONS } from '@/core/rbac';
import { getUserInfo } from '@/shared/models/user';
import { respData, respErr } from '@/shared/lib/resp';
import { hasPermission } from '@/shared/services/rbac';
import {
  addMessage,
  getTicketById,
  getTicketMessages,
  sanitizeAttachments,
  updateTicketStatus,
  type TicketStatus,
} from '@/shared/services/tickets';

async function checkAdmin(): Promise<boolean> {
  const user = await getUserInfo();
  if (!user) return false;
  return hasPermission(user.id, PERMISSIONS.ADMIN_ACCESS);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await checkAdmin())) {
      return respErr('no permission');
    }
    const { id } = await params;
    const ticket = await getTicketById(id);
    if (!ticket) return respErr('Ticket not found');
    const messages = await getTicketMessages(id);
    return respData({ ticket, messages });
  } catch (error: any) {
    console.error('admin get ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}

// Admin reply — marks the ticket as replied (awaiting user)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserInfo();
    if (!user || !(await hasPermission(user.id, PERMISSIONS.ADMIN_ACCESS))) {
      return respErr('no permission');
    }
    const { id } = await params;
    const ticket = await getTicketById(id);
    if (!ticket) return respErr('Ticket not found');

    const body = await req.json().catch(() => ({}));
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!content) return respErr('Content is required');
    if (content.length > 5000) return respErr('Content is too long');

    const attachments = sanitizeAttachments(body.attachments);
    if (attachments === null) return respErr('Invalid attachments');

    const message = await addMessage({
      ticketId: id,
      userId: user.id,
      role: 'admin',
      content,
      attachments,
    });
    return respData(message);
  } catch (error: any) {
    console.error('admin reply ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}

// Admin may set any status (close / reopen)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getUserInfo();
    if (!user || !(await hasPermission(user.id, PERMISSIONS.ADMIN_ACCESS))) {
      return respErr('no permission');
    }
    const { id } = await params;
    const ticket = await getTicketById(id);
    if (!ticket) return respErr('Ticket not found');

    const body = await req.json().catch(() => ({}));
    const status = body?.status as TicketStatus;
    if (!['open', 'replied', 'closed'].includes(status)) {
      return respErr('Invalid status');
    }

    const updated = await updateTicketStatus(id, status);
    return respData(updated);
  } catch (error: any) {
    console.error('admin update ticket failed:', error);
    return respErr(error.message || 'Internal error');
  }
}
