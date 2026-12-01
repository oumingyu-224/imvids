import { getTranslations, setRequestLocale } from 'next-intl/server';

import { PERMISSIONS, requirePermission } from '@/core/rbac';
import { Header, Main, MainHeader } from '@/shared/blocks/dashboard';
import { AdminTicketsClient } from '@/shared/blocks/tickets/admin-tickets-client';
import { Crumb } from '@/shared/types/blocks/common';

export default async function AdminTicketsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Check if user has admin access
  await requirePermission({
    code: PERMISSIONS.ADMIN_ACCESS,
    redirectUrl: '/admin/no-permission',
    locale,
  });

  const t = await getTranslations('admin.tickets');

  const crumbs: Crumb[] = [
    { title: t('crumbs_admin'), url: '/admin' },
    { title: t('crumbs_tickets'), is_active: true },
  ];

  return (
    <>
      <Header crumbs={crumbs} />
      <Main>
        <MainHeader title={t('title')} />
        <AdminTicketsClient />
      </Main>
    </>
  );
}
