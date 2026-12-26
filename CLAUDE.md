# omolet_front_end

omolet 舞蹈/健身工作室小程序（原生微信小程序，AppID `wx3bda1155b6a5fa6e`）。后端在 `C:\Dev\omolet_back_end`，发版规则见那边的 CLAUDE.md。

## 干活方式：派给 subagent，不占住主对话

- 每个对话都一样：任务派给 subagent 做，放后台跑；主对话只负责和用户沟通、拆任务、派活、核对结果、汇报。
- 能并行的拆开，同一条消息里派多个；有先后依赖的才排队。
- 永远不要让主对话等着：派完就告诉用户派了什么，然后结束这一轮，用户随时能插话；subagent 做完会自动通知，不要轮询、不要干等。非得在主对话跑的长命令也放后台。
- 用户中途说的新事、改的要求，马上回应：再派一个，或转告正在做的那个。
- 两个 subagent 不同时改同一批文件；要同时改同一个 repo，就各开 worktree。
- 要用户拿主意或确认的事（比如上线），由主对话来问，subagent 不自己决定。
- 一句话能答的问题直接答，不用派。
- 对话太长、需要压缩时，不用问，直接写 handover：存到后端 repo 的 `docs/handover/YYYY-MM-DD_主题.md`（前后端共用），写清目标、用户定过的事、已做完的（提交号、文件）、没做完的和下一步、还在跑的 subagent、踩过的坑；不写密钥。写完把路径告诉用户，新对话先读它再接着做。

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
