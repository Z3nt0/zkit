import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const [command, name, owner, ...extra] = process.argv.slice(2)
const directory = path.resolve(process.env.ZKIT_REVIEW_LOCK_DIR ||
  path.join(os.homedir(), '.z-agentic', 'challenge', 'locks'))

function run() {
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(name) || extra.length ||
      (command !== 'claim' && command !== 'release') ||
      (command === 'claim' && owner !== undefined) ||
      (command === 'release' && typeof owner !== 'string')) {
    throw new Error('Usage: node review-lock.mjs claim NAME | release NAME OWNER')
  }

  const file = path.join(directory, `${name}.json`)
  if (command === 'claim') {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
    const record = { owner: crypto.randomUUID(), createdAt: new Date().toISOString() }
    try {
      fs.writeFileSync(file, JSON.stringify(record) + '\n', { flag: 'wx', mode: 0o600 })
    } catch (error) {
      if (error.code === 'EEXIST') return { acquired: false }
      throw error
    }
    return { acquired: true, ...record }
  }

  let record
  try {
    if (!fs.lstatSync(file).isFile()) throw new Error('The runner lock is not a regular file.')
    record = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return { released: false }
    throw error
  }
  if (!record || typeof record.owner !== 'string' || record.owner !== owner) {
    throw new Error('The runner lock belongs to another owner.')
  }
  fs.unlinkSync(file)
  return { released: true }
}

try {
  process.stdout.write(JSON.stringify(run()) + '\n')
} catch (error) {
  process.stderr.write(error instanceof SyntaxError
    ? 'The runner lock is damaged; inspect the interrupted run before recovery.\n'
    : `${error.code ? `Runner lock operation failed (${error.code}).` : error.message}\n`)
  process.exitCode = 1
}
