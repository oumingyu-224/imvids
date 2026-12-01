import { setRequestLocale } from 'next-intl/server';

import { Empty } from '@/shared/blocks/common';
import { UserTicketsClient } from '@/shared/blocks/tickets/user-tickets-client';
import { getUserInfo } from '@/shared/models/user';

export default async function TicketsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await getUserInfo();
  if (!user) {
    return <Empty message="no auth, please sign in" />;
  }

  return (
    <div className="container py-10">
      <UserTicketsClient />
    </div>
  );
}
