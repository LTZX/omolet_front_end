# omolet_front_end

omolet 舞蹈/健身工作室小程序（原生微信小程序，AppID `wx3bda1155b6a5fa6e`）。后端在 `C:\Dev\omolet_back_end`，发版规则见那边的 CLAUDE.md。

## Commit 说明

`git commit` 标题用**中文**，一行，写为什么。不要改写已经 push 的 `main`。

## 分支和目录

| 目录 | 分支 | 用途 |
|---|---|---|
| `C:\Dev\omolet_front_end` | `main` | 开发；上传脚本和 `node_modules` 在这里 |
| `C:\Dev\omolet_front_end-release` | `release/omolet` | 上传给微信的代码（worktree） |

`release/omolet` 只 cherry-pick 要发的提交，不要 `merge main`。

## 上传

在 `main` 目录下跑，传的是 release worktree：

```bash
cd /c/Dev/omolet_front_end
node scripts/ci_upload.js --bump patch --desc "说明"
```

- 按 `scripts/mp_version.json` 自动递增，上传成功才写回，记得 commit。
- 密钥：`C:\Dev\Config\omolet\private.wx3bda1155b6a5fa6e.key`。
- IP 白名单只加了这台机器的 IPv4（家宽会变）。报 `-10008 invalid ip` 就去小程序后台「开发管理 → 开发设置 → 小程序代码上传」更新白名单。
- 上传后是开发版，要在小程序后台「版本管理」提交审核、发布。
- 依赖后端新接口的前端改动：后端先上，小程序再提审。

## 说「发」「发布」时

前后端两个 repo 一起处理：两边 `main` 该提交的提交、push（不相关的未提交改动先问）；后端按它 CLAUDE.md 的流程 cherry-pick、`--dry-run`、上线、打 tag；前端 cherry-pick 到 `release/omolet`、跑上传脚本、提交 `scripts/mp_version.json` 并 push。依赖后端新接口的后端先上。发完两个 repo 都回 `main`，说明每一步的退出码。
