'use client';

import { envConfigs } from '@/config';
import { Brand as BrandType } from '@/shared/types/blocks/common';

export function Copyright({ brand }: { brand: BrandType }) {
  // 服务端渲染与客户端一致取真实当前年，爬虫看到的不再是有 2024 兜底的年份
  const currentYear = new Date().getFullYear();

  return (
    <div className={`text-muted-foreground text-sm`}>
      © {currentYear}{' '}
      <a
        href={brand?.url || envConfigs.app_url}
        target={brand?.target || ''}
        className="cursor-pointer text-[#1773ea] hover:text-[#1569d5]"
      >
        {brand?.title || envConfigs.app_name}
      </a>
      , All rights reserved
    </div>
  );
}
