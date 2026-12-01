# Vercel → Cloudflare 迁移复盘（2026-12-01）

> 站点：oddbeam.com（ShipAny 模板，Next.js）
> 状态：**迁移完成，已上线**。域名已切到 Cloudflare Worker，Git 集成持续部署运行中。
> 关联文档：[cloudflare-migration.md](./cloudflare-migration.md)（八阶段步骤）、[cloudflare-git-setup.md](./cloudflare-git-setup.md)（控制台配置清单）

---

## 一、迁移背景

- Vercel Fluid Compute CPU 超限，部署被暂停至 2026-12-31，必须迁走。
- 选型 Cloudflare Workers：ShipAny 模板已预埋 CF 适配（`cf` 脚本、wrangler 示例、R2 provider 走 aws4fetch），成本最低。

## 二、迁移前评估：三个缺口

| 缺口 | 处理 |
|---|---|
| Next 16.0.7（OpenNext 不支持 Next 16，硬阻塞） | 降级到 **Next 15.5.5** |
| `open-next.config.ts` 缺失 | 新建 |
| `opennextjs-cloudflare` 依赖未安装 | 安装 1.20.19 |

附带改动：`config.ts` 两处 `revalidateTag` 去掉 Next 16 才有的第二参数。

⚠️ **npm 上的 `opennextjs-cloudflare`（无 @opennextjs 前缀）是安全占位包，装了等于没装**。排查安装问题时先核对包名真伪（scoped 包 vs 占位包）。

## 三、部署方式：本地 wrangler → Git 集成

- 本地 `wrangler deploy` **卡在 Worker 包上传**：代理环境下 8MB 大包静默挂起，Worker 无部署记录，放弃。
- 改走 **CF Git 集成（Workers Builds）云端构建**：连 GitHub 仓库，`cf` 分支 push 自动构建部署。
- 关键配置：构建命令需先把 `wrangler.ci.toml` 复制为 `wrangler.toml`（仓库里只放非敏感配置，`keep_vars=true`；含密钥的本地 wrangler.toml 不入库）。
- 分支策略：`main` 分支不动（保护 Vercel 残余生产），CF 部署走 `cf` 分支。

## 四、迁移中踩的坑与修复（bug 记录）

### 1. 根路径 404（已修，commit b1edfe7）
- 真因：`src/proxy.ts` 是 **Next 16 的中间件文件命名**（导出函数也叫 `proxy`），降级 Next 15.5.5 后被静默忽略，导致根路径 404。
- 修复：改名 `src/middleware.ts` + 导出函数改为 `middleware`。

### 2. 登录被拦（已修，commit 9b1470b）
- 现象：登录 403，页面误判为「邮箱未验证」跳验证页。
- 真因：better-auth 来源域名校验，`trustedOrigins` 信任列表只有 www，裸域被拒。
- 修复：trustedOrigins 兼容 www/裸域；登录邮箱验证改为后台开关 `email_verification_enabled` 控制（默认关闭）；admin/super_admin 永不拦截。

### 3. Worker 1102/503（已解决）
- 免费版 10ms CPU 限额不够用。
- 解决：**升级 Workers Paid（$5/月）**。

### 4. pnpm 11 安装异常（已解决）
- `symlinkAllModules ENOENT`：pnpm 11 残留状态导致，**干净目录重装后消失**，未复现。

### 5. drizzle-kit push 崩溃（已绕过）
- `db:push` 在拉取远端 schema 处理 check 约束时内部报错崩溃。
- 绕过：用 `db:generate` 产出迁移文件 + **`db:migrate`** 应用，成功。以后建表走 migrate 流程。

## 五、数据库与存储

### 数据库（Hyperdrive）
- CF 线上经 **Hyperdrive**（ID `020587fe211b4d9184b9c87db83867e9`）连首尔库：项目 `soxwv`，schema `oddbeam`。
- 本地环境事实：`.env.development` 连首尔库；`.env.local` / `.env.production` 连新加坡库 `tiitq`（已 ENOTFOUND，疑似暂停）。
- ⚠️ 首尔库 `user` 表在 `public` 和 `oddbeam` 两个 schema 各有一份账号，排查账号问题时先确认 schema。

### 存储（R2）
- 代码**零改动**，后台配 `r2_*` 配置项即可。
- ⚠️ **必须配 `r2_domain`**（自定义域 `r2.oddbeam.com`），否则公开 URL 指向不可访问的 S3 endpoint，图片/视频全挂。

## 六、域名切换

- `oddbeam.com` + `www` 已切到 Worker；用户在 DNS 页手动加 CNAME `www → oddbeam.com` 打通 www。

## 七、CF 变量配置要点

- **构建变量 vs 运行时变量要分清**：`NEXT_PUBLIC_*` 是编译期注入，必须放**构建变量**，只放运行时变量会导致前端拿到空值。
- 敏感密钥不在 wrangler.ci.toml 里，靠控制台变量 + `keep_vars=true` 保留。

## 八、迁移后的后续迭代（同日，cf 分支）

- 邮件接入：Cloudflare Email Service Provider（`src/extensions/email/cloudflare.ts`）、发件人配置、Hyperdrive bug 修复。
- 邮件地址统一为 `noreply@oddbeam.com`（7 个文件）。
- 工单系统从 image-agent 移植：ticket/ticket_message 两表、服务层、用户/管理 API 与页面、右下角悬浮建单按钮（commit 741d242，38 文件 +5778 行）；建表走 generate + migrate。
- 发信收信最后一步：后台 → 设置 → 邮件 → 开启「Cloudflare Email Service」、发件人填 `OddBeam <noreply@oddbeam.com>`。

## 九、经验教训（后续操作必读）

1. **先验证再下结论**，不猜；报数字/状态前必须用命令核实。
2. 安装类命令优先低耗时方案（换源/换版本），不全量重下载；长时间卡住的命令行部署改走云端方案。
3. 一次查完、一次给全，附出处；估算必须标注「估算」。
4. 大包上传在代理环境容易静默挂起——能用 Git 集成构建就不要本地 wrangler deploy。

## 十、日后换环境/重建的快速核对清单

- [ ] Next 版本 15.5.5（勿升 16，OpenNext 不支持）
- [ ] `opennextjs-cloudflare` 已装（确认非占位包）
- [ ] `src/middleware.ts` 存在且导出 `middleware`
- [ ] `open-next.config.ts` 存在
- [ ] 构建命令含 `cp wrangler.ci.toml wrangler.toml`
- [ ] `NEXT_PUBLIC_*` 在构建变量里
- [ ] Hyperdrive 绑定指向首尔库 soxwv/oddbeam
- [ ] 后台 R2 配置含 `r2_domain`
- [ ] trustedOrigins 含 www 与裸域
- [ ] 建表走 `pnpm db:generate` + `pnpm db:migrate`（不走 db:push）
