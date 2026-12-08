'use client';

import { Fragment } from 'react';

import { Link } from '@/core/i18n/navigation';

// 正文描述里的 markdown 内链解析：[文字](/路径) → 站内 Link（locale 自动前缀）。
// 全站存量 json 零 [x](/) 模式（2026-12-08 实测），只有新增链接的描述才会走到解析分支，
// 其余文字原样输出，对现有页面零影响。
const LINK_PATTERN = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

export function RichText({ text }: { text?: string }) {
  if (!text) {
    return null;
  }

  const nodes: React.ReactNode[] = [];
  const pattern = new RegExp(LINK_PATTERN);
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`t-${nodes.length}`}>{text.slice(lastIndex, match.index)}</Fragment>
      );
    }
    nodes.push(
      <Link
        key={`l-${nodes.length}`}
        href={match[2]}
        className="font-medium text-sky-600 underline-offset-2 hover:underline dark:text-sky-400"
      >
        {match[1]}
      </Link>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    nodes.push(<Fragment key={`t-${nodes.length}`}>{text.slice(lastIndex)}</Fragment>);
  }

  return <>{nodes}</>;
}
