import { PERMISSIONS } from '@/core/rbac';
import { getUserInfo } from '@/shared/models/user';
import { respData, respErr } from '@/shared/lib/resp';
import { hasPermission } from '@/shared/services/rbac';
import {
  listAllTickets,
  VALID_TICKET_STATUSES,
  type TicketStatus,
} from '@/shared/services/tickets';

async function checkAdmin(): Promise<{ id: string } | null> {
  const user = await getUserInfo();
  if (!user) return null;
  const allowed = await hasPermission(user.id, PERMISSIONS.ADMIN_ACCESS);
  if (!allowed) return null;
  return user;
}

export async function GET(req: Request) {
  try {
    const admin = await checkAdmin();
    if (!admin) {
      return respErr('no permission');
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get('pageSize') || '20'))
    );
    const status = searchParams.get('status') as TicketStatus | null;
    const search = searchParams.get('keyword') || undefined;

    const { items, total } = await listAllTickets({
      page,
      pageSize,
      status: status && VALID_TICKET_STATUSES.includes(status) ? status : undefined,
      search,
    });
    return respData({ items, total });
  } catch (error: any) {
    console.error('admin list tickets failed:', error);
    return respErr(error.message || 'Internal error');
  }
}
