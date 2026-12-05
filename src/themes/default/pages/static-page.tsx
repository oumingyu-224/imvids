import { getThemeBlock } from '@/core/theme';
import { envConfigs } from '@/config';
import { getPostDate } from '@/shared/models/post';
import { Post as PostType } from '@/shared/types/blocks/blog';

export default async function StaticPage({
  locale,
  post,
}: {
  locale?: string;
  post: PostType;
}) {
  const PageDetail = await getThemeBlock('page-detail');

  // 生效日期单源：法律页（terms-of-service / privacy-policy）统一读
  // envConfigs.legal_effective_date，mdx frontmatter 不再各自维护日期
  const effectiveDate = envConfigs.legal_effective_date
    ? getPostDate({
        created_at: envConfigs.legal_effective_date,
        locale,
      })
    : post.created_at;

  return <PageDetail post={{ ...post, created_at: effectiveDate }} />;
}
