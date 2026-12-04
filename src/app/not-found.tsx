import type { Metadata } from 'next';

import Image from 'next/image';
import Link from 'next/link';

import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Button } from '@/shared/components/ui/button';

export const metadata: Metadata = {
  title: 'Page not found | Oddbeam',
  description:
    'The page you are looking for does not exist on Oddbeam. Head back to the homepage to keep creating.',
};

export default function NotFoundPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4">
      <Image src="/logo.png" alt="Logo" width={80} height={80} />
      <h1 className="text-2xl font-normal">Page not found</h1>
      <Button asChild>
        <Link href="/" className="mt-4">
          <SmartIcon name="ArrowLeft" />
          <span>Back to Home</span>
        </Link>
      </Button>
    </div>
  );
}
