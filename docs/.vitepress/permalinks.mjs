import { randomInt } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import glob from 'fast-glob'
import matter from 'gray-matter'

const alphabet = '23456789abcdefghjkmnpqrstuvwxyz'
const validId = new RegExp(`^[${alphabet}]{6}$`)
const pages = new Set(['index.md', 'aboutme.md', 'timeline.md'])

function assignId(file, used) {
  if (process.env.CI || process.env.VERCEL) {
    throw new Error(`${file} 缺少永久 ID，请在本地运行 pnpm dev 并提交生成的 id`)
  }
  let id
  do {
    id = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
  } while (used.has(id))

  const source = readFileSync(file, 'utf8')
  const newline = source.includes('\r\n') ? '\r\n' : '\n'
  const field = `id: '${id}'${newline}`
  const updated = /^\uFEFF?---\r?\n/.test(source)
    ? source.replace(/^\uFEFF?---\r?\n/, `$&${field}`)
    : `---${newline}${field}---${newline}${source.replace(/^\uFEFF/, '')}`
  writeFileSync(file, updated)
  return id
}

export function articleRewrites(root = 'docs') {
  const used = new Map()
  const pending = []
  const rewrites = {}
  for (const file of glob.sync('**/*.md', { cwd: root, ignore: ['node_modules/**'] })) {
    if (file.startsWith('p/')) throw new Error(`${file} 占用了永久链接目录 p/`)
    const { data } = matter.read(join(root, file))
    if (!Object.hasOwn(data, 'id')) {
      if (pages.has(file) || ['page', 'home'].includes(data.layout) ||
          (file.endsWith('/index.md') && data.sidebar?.title)) continue
      pending.push(file)
      continue
    }
    const { id } = data
    if (typeof id !== 'string' || !validId.test(id)) throw new Error(`${file} 的永久 ID 非法：${id}`)
    if (used.has(id)) throw new Error(`永久 ID ${id} 重复：${used.get(id)} 和 ${file}`)
    used.set(id, file)
  }
  for (const file of pending) used.set(assignId(join(root, file), used), file)
  for (const [id, file] of used) {
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    rewrites[`^${escaped}$`] = `p/${id}.md`
  }
  return rewrites
}
