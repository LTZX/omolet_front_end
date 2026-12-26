#!/usr/bin/env node
'use strict'

// omolet 小程序上传（miniprogram-ci，不走开发者工具图形界面）。
//
// 在 C:\Dev\omolet_front_end（main）下跑，传的是发版 worktree C:\Dev\omolet_front_end-release（release/omolet）：
//   node scripts/ci_upload.js --bump patch --desc "说明"      # 常用：按 mp_version.json 自动 +1
//   node scripts/ci_upload.js --version 2.3.0 --desc "说明"   # 手动指定（第一次必须这样，填线上版本的下一个）
//
// --bump patch|minor|major：x.y.Z+1 / x.Y+1.0 / X+1.0.0
// 上传成功才把新版本号写回 scripts/mp_version.json（失败不改）。
// 上传后是「开发版」，还要去小程序后台「版本管理」设为体验版/提交审核/发布。

const path = require('path')
const fs = require('fs')
const dns = require('dns')
const { execSync } = require('child_process')
const ci = require('miniprogram-ci')

// 这台机器有 IPv4/IPv6 两个出口，微信 CI 白名单只加了 IPv4；不固定 IPv4 优先会随机被拒（-10008 invalid ip）
dns.setDefaultResultOrder('ipv4first')

const APPID = 'wx3bda1155b6a5fa6e'
const RELEASE_BRANCH = 'release/omolet'
const PROJECT_PATH = process.env.OMOLET_MP_PROJECT || path.resolve(__dirname, '..', '..', 'omolet_front_end-release')
const KEY_PATH = process.env.OMOLET_MP_KEY || path.resolve(__dirname, '..', '..', 'Config', 'omolet', `private.${APPID}.key`)
const VERSION_FILE = path.join(__dirname, 'mp_version.json')

function parseArgs(argv) {
  const out = { robot: 1 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    out[a.slice(2)] = argv[i + 1]
    i++
  }
  return out
}

function bumpVersion(current, kind) {
  let [major, minor, patch] = String(current).split('.').map((n) => parseInt(n, 10) || 0)
  if (kind === 'major') return `${major + 1}.0.0`
  if (kind === 'minor') return `${major}.${minor + 1}.0`
  if (kind === 'patch') return `${major}.${minor}.${patch + 1}`
  throw new Error(`--bump 只能是 patch | minor | major，不认识：${kind}`)
}

function git(cmd) {
  return execSync(`git -C "${PROJECT_PATH}" ${cmd}`, { encoding: 'utf8' }).trim()
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const robot = Number(args.robot) || 1
  if (!args.desc) {
    console.error('缺 --desc')
    process.exit(1)
  }

  const versions = fs.existsSync(VERSION_FILE) ? JSON.parse(fs.readFileSync(VERSION_FILE, 'utf8')) : {}
  let version = args.version
  if (!version) {
    if (!args.bump) {
      console.error('要么 --bump patch|minor|major，要么 --version 手动指定')
      process.exit(1)
    }
    if (!versions.omolet) {
      console.error('mp_version.json 里还没有版本号：第一次请用 --version 指定（线上版本的下一个）')
      process.exit(1)
    }
    version = bumpVersion(versions.omolet, args.bump)
    console.log(`当前版本 ${versions.omolet} → 本次 ${version}（${args.bump}）`)
  }

  if (!fs.existsSync(KEY_PATH)) {
    console.error(`找不到上传密钥：${KEY_PATH}`)
    process.exit(1)
  }
  if (!fs.existsSync(PROJECT_PATH)) {
    console.error(`找不到发版目录：${PROJECT_PATH}`)
    process.exit(1)
  }
  const branch = git('rev-parse --abbrev-ref HEAD')
  if (branch !== RELEASE_BRANCH) {
    console.error(`${PROJECT_PATH} 不在 ${RELEASE_BRANCH} 上（当前 ${branch}）`)
    process.exit(1)
  }
  if (git('status --porcelain')) {
    console.error(`${PROJECT_PATH} 有未提交的改动，先提交或清掉`)
    process.exit(1)
  }

  const project = new ci.Project({
    appid: APPID,
    type: 'miniProgram',
    projectPath: PROJECT_PATH,
    privateKeyPath: KEY_PATH,
    // 仓库里的工具文件不进小程序包
    ignores: ['node_modules/**/*', 'scripts/**/*', '.claude/**/*', 'docs/**/*', 'package.json', 'package-lock.json', 'CLAUDE.md', '.gitattributes', '.gitignore'],
  })

  console.log(`上传 omolet（${APPID}）← ${PROJECT_PATH} [${branch} ${git('rev-parse --short HEAD')}]`)
  console.log(`version=${version} desc=${args.desc} robot=${robot}`)

  const result = await ci.upload({
    project,
    version,
    desc: args.desc,
    robot,
    setting: {
      es6: true,
      es7: true,
      minify: true,
      codeProtect: false,
      minifyWXSS: true,
      minifyWXML: true,
      autoPrefixWXSS: true,
    },
    onProgressUpdate: (task) => {
      if (task && task.message) console.log(task.message)
    },
  })

  console.log('上传完成：')
  console.log(result)

  fs.writeFileSync(VERSION_FILE, JSON.stringify({ ...versions, omolet: version }, null, 2) + '\n')
  console.log(`版本号已写回 scripts/mp_version.json：${version}（记得 commit）`)
}

main().catch((err) => {
  console.error('上传失败：', err && err.message ? err.message : err)
  process.exit(1)
})
