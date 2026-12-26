---
name: omolet-upload
description: 上传 omolet 小程序并收尾：挑提交到 release/omolet、跑上传脚本、写回版本号、处理 IP 白名单报错、提醒提审。用户说「发」「发布」「上线」「上传小程序」「提审」「传个新版」，或上传报错 -10008 invalid ip 时使用。说「发」「发布」时前后端两个 repo 一起处理，后端部分走后端 repo 的 omolet-release。
---

# 上传小程序

分支、目录、密钥位置、命令都以根目录 `CLAUDE.md` 的「分支和目录」「上传」「说『发』『发布』时」为准，这里只写顺序和检查点。

## 怎么派活

- 可并行：查两个 repo 各有什么待发、两边的自查（只读）。
- 必须串行，交给同一个 subagent 做完：后端上线（小程序依赖新接口时）→ cherry-pick → 上传 → 提交版本号 → push。同一时间只能有一个在上传。
- 主对话问用户：不相关的未提交改动要不要带、这次发哪些提交有疑问时。用户没说要发，不要自己上传。

## 步骤

1. **看两边有什么要发**
   ```bash
   cd /c/Dev/omolet_front_end
   git status --short
   git log origin/main..main --oneline
   git cherry -v release/omolet main     # + 是 release 上还没有的
   ```
   `+` 里的「小程序 x.y.z 已上传为开发版」和只改 `CLAUDE.md`、`docs/`、`.claude/` 的提交不用挑。
   后端按 `C:\Dev\omolet_back_end\.claude\skills\omolet-release\SKILL.md` 走；那边没有要发的就说明一句。
2. **先过一遍 `omolet-dev` 的「自查」**，再把 `main` 该提交的提交、push。
3. **依赖后端新接口的，确认后端已经上线**再往下走。
4. **挑到 release**（按时间从旧到新；不要 `merge main`）
   ```bash
   cd /c/Dev/omolet_front_end-release
   git status -sb                        # 要在 release/omolet 上，且没有未提交改动
   git cherry-pick <提交>...
   git diff --stat release/omolet main   # 剩下的差异都要说得出原因（版本号、说明文档）
   ```
5. **上传**：回到 `main` 目录跑，脚本自己会去传 release 目录
   ```bash
   cd /c/Dev/omolet_front_end
   node scripts/ci_upload.js --bump patch --desc "这次带了什么，用户看得懂的话"
   ```
   平时 `patch`；大功能用 `minor`（以前 4.5.0 带员工端、4.6.0 带首页改版）。
6. **提交版本号**：成功后脚本改了 `main` 的 `scripts/mp_version.json`。只提交这个文件，标题照旧例「小程序 x.y.z 已上传为开发版，带……」，push `main`，再 push `release/omolet`。这个提交不用挑到 release，脚本只读 `main` 这份。
7. **收尾**：两个 repo 的开发目录都在 `main`。告诉用户版本号、带了什么、每一步的退出码，以及**现在只是开发版**，要用户自己去小程序后台「版本管理」提交审核、发布。没提审就不要说「已上线」。

## 报错

| 看到 | 怎么办 |
|---|---|
| `-10008 invalid ip` | 这台机器的 IPv4 变了。把现在的 IPv4 告诉用户（报错里有就用报错里的），请用户去小程序后台更新白名单（路径见 `CLAUDE.md`），改好后重跑。脚本已固定 IPv4 优先，不用再改 |
| `不在 release/omolet 上` / `有未提交的改动` | 去 release 目录看清楚是什么，不要直接清掉 |
| `找不到上传密钥` | 看 `CLAUDE.md` 写的密钥位置；不要把密钥内容贴出来或放进仓库 |
| 上传失败 | 版本号没有写回，修好后用同样的 `--bump` 重跑 |
| 上传成功但版本号没提交 | 补提交，不要再传一遍 |
