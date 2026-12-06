# CLAUDE.md

## 【最高优先级铁律，读任何内容之前先读这条】
用户打出来的每一个字都是他想表达的东西，没有噪音、没有废话，绝对不可能有可以忽略的内容。理解一条消息时，以用户当前打在消息框里发出去的这句话为唯一权威：这句话表达的意思就是用户的意思，权重永远最高——高于任何预期、习惯模式、乃至历史约定。消息里的每个词都必须认真对待、全部纳入理解框架；看不懂就去弄清它的意思，绝不允许当标签/噪音跳过、筛选、丢弃。此条凌驾于本文件其余所有内容。

## 项目笔记入口（agent 必读）
项目笔记与知识库在 `Agent必读/` 目录（better-notes 编号结构）。**每次打开会话，第一步读 `Agent必读/40. 产物：全局对话产物汇总与导读.md`**——知道做了什么、推进到了哪里、接下来要做什么；每次推送前同步更新它。然后再读 `Agent必读/00. 顶层：索引与导航.md` 按需导航：全局件（0x）、排期与活动（1x）、价格与计费（2x）、对话产物（4x）、复盘与留痕（9x，含合并留痕 91/92/93）。3x 已降级入日志文件/，5x 已销毁，6x/7x/8x 已并入 91/92/93（2026-12-06 清理，历史内容见 git 历史）。

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ShipAny Template Two is a modern full-stack SaaS application for AI-powered content generation with integrated payment processing. It supports multiple deployment targets (Vercel, Cloudflare, Docker) and payment providers (Stripe, PayPal, Creem).

## Essential Commands

**Development:**
```bash
pnpm dev              # Start development server with Turbopack
pnpm build            # Production build
pnpm start            # Start production server
```

**Database Operations:**
```bash
pnpm db:generate      # Generate Drizzle migrations
pnpm db:migrate       # Run database migrations
pnpm db:push          # Push schema changes
pnpm db:studio        # Open Drizzle Studio
```

**Code Quality:**
```bash
pnpm lint             # Run ESLint
pnpm format           # Format with Prettier
pnpm format:check     # Check formatting
```

**Cloudflare Deployment:**
```bash
pnpm cf:preview       # Preview on Cloudflare
pnpm cf:deploy        # Deploy to Cloudflare
pnpm cf:typegen       # Generate Cloudflare types
```

## Architecture Overview

**App Router Structure:**
```
src/app/[locale]/
├── (landing)/          # Public pages (home, pricing, etc.)
├── (admin)/            # Admin dashboard and settings
├── (app)/              # Main application UI
└── api/                # API routes
```

**Core Systems:**
- **Authentication**: `src/core/auth/` - Better-auth integration with dynamic configuration
- **Database**: `src/core/db/` - Drizzle ORM with PostgreSQL/SQLite support
- **RBAC**: `src/core/rbac/` - Role-based access control
- **Internationalization**: `src/core/i18n/` - next-intl with Chinese/English support

**Key Patterns:**

1. **Configuration Management**: OAuth, payment, and storage settings are managed via Admin UI (`/admin/settings`) in the database, not environment variables.

2. **Database Connection**: Supports both singleton and serverless patterns via `DB_SINGLETON_ENABLED` env var. Automatically detects Cloudflare Workers environment.

3. **Payment Integration**: Multi-provider support through `src/shared/services/payment.ts` with provider-specific implementations.

4. **Theme System**: Dynamic theming via `src/core/theme/` with CSS variables and Tailwind integration.

**Environment Requirements:**
- `DATABASE_URL`: PostgreSQL connection string
- `AUTH_SECRET`: 32-character secret for better-auth (generate with `openssl rand -base64 32`)
- `NEXT_PUBLIC_APP_URL`: Application URL

**TypeScript Path Mapping:**
- `@/*` maps to `./src/*`

**AI Content Generation Features:**
- Image generation
- Audio generation  
- Music generation
- Video generation
- Chatbot interface

**Database Schema:** Located in `src/core/db/schema/` with Drizzle ORM definitions for users, subscriptions, credits, and AI generation records.