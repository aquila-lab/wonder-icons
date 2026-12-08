#!/usr/bin/env node
// Releases every package from your machine, all at one version:
//
//   npm run release            publish the current version (the first release,
//                              or finishing a release that stopped halfway)
//   npm run release:patch      redrawn icons and fixes
//   npm run release:minor      new icons or options
//   npm run release:major      removed or renamed icons without an alias
//
// Add `-- --dry-run` to try it: nothing is published, committed or pushed.
//
// It checks git and your npm login, bumps every package, runs `npm run check`,
// asks before publishing, publishes each package not yet on npm at that
// version, then commits the bump, tags it vX.Y.Z and pushes.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BUMPS = ['patch', 'minor', 'major']

const args = process.argv.slice(2)
const bump = args.find(arg => BUMPS.includes(arg))
const dryRun = args.includes('--dry-run')
const yes = args.includes('--yes')
const unknown = args.filter(arg => arg !== bump && arg !== '--dry-run' && arg !== '--yes')

function fail(message) {
  console.error(`\n✖ ${message}`)
  process.exit(1)
}
const step = message => console.log(`\n▸ ${message}`)
const run = (command, commandArgs, options = {}) => execFileSync(command, commandArgs, { cwd: REPO, stdio: 'inherit', ...options })
const read = (command, commandArgs) => execFileSync(command, commandArgs, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

if (unknown.length) fail(`Unknown argument ${unknown.join(' ')}. Use patch, minor or major, and optionally --dry-run.`)

const packages = readdirSync(join(REPO, 'packages'))
  .map(folder => join(REPO, 'packages', folder))
  .filter(dir => existsSync(join(dir, 'package.json')))
  .map(dir => ({ dir, ...JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) }))
  .filter(pkg => !pkg.private)

function isPublished(name, version) {
  try {
    return read('npm', ['view', `${name}@${version}`, 'version']) === version
  } catch {
    return false
  }
}

function nextVersion(version, kind) {
  const [major, minor, patch] = version.split('.').map(Number)
  if (kind === 'major') return `${major + 1}.0.0`
  if (kind === 'minor') return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
}

const bumpedFiles = () => [...packages.map(pkg => join(pkg.dir, 'package.json')), join(REPO, 'package-lock.json')]

async function main() {
  step('Checking git')
  const branch = read('git', ['branch', '--show-current'])
  if (read('git', ['status', '--porcelain'])) fail('Commit or stash your changes first.')
  if (branch !== 'master') {
    if (!dryRun) fail(`Release from master; you are on ${branch}.`)
    console.log(`  On ${branch}, not master: fine for a dry run.`)
  } else {
    run('git', ['pull', '--ff-only', 'origin', 'master'])
  }

  step('Checking your npm login')
  let user
  try {
    user = read('npm', ['whoami'])
  } catch {
    fail('You are not logged in to npm. Run `npm login` with an account in the wonder-design organisation.')
  }
  console.log(`  Logged in as ${user}.`)

  const versions = new Set(packages.map(pkg => pkg.version))
  if (versions.size !== 1) fail(`The packages have different versions (${[...versions].join(', ')}); they must share one.`)
  const current = [...versions][0]
  const version = bump ? nextVersion(current, bump) : current
  const pending = packages.filter(pkg => !isPublished(pkg.name, version))

  if (!pending.length) fail(`Every package is already on npm at ${version}. Use npm run release:patch (or :minor, :major) for a new version.`)
  if (bump && pending.length !== packages.length) fail(`Some packages are already on npm at ${version}.`)

  console.log(`\n  ${bump ? `${current} → ${version}` : version}, publishing as ${user}${dryRun ? ' (dry run)' : ''}:`)
  for (const pkg of pending) console.log(`    ${pkg.name}`)
  if (!yes) {
    const prompt = createInterface({ input: process.stdin, output: process.stdout })
    const answer = await prompt.question('\n  Continue? [y/N] ')
    prompt.close()
    if (!/^y(es)?$/i.test(answer.trim())) fail('Stopped. Nothing was changed.')
  }

  let committed = false
  try {
    if (bump) {
      step(`Setting every package to ${version}`)
      run('npm', ['version', version, '--workspaces', '--no-git-tag-version', '--ignore-scripts'])
    }

    step('Installing, building and testing (npm run check)')
    run('npm', ['ci'])
    run('npm', ['run', 'check'])

    if (bump && !dryRun) {
      run('git', ['add', ...bumpedFiles()])
      run('git', ['commit', '-m', `Release v${version}`])
      committed = true
    }

    step(`Publishing ${pending.length} package(s)`)
    for (const pkg of pending) {
      console.log(`\n  ${pkg.name}@${version}`)
      run('npm', ['publish', '--access', 'public', ...(dryRun ? ['--dry-run'] : [])], { cwd: pkg.dir })
    }

    if (dryRun) {
      console.log(`\n✔ Dry run finished: ${version} would be published. Nothing was published, committed or pushed.`)
      return
    }

    step('Tagging and pushing')
    if (!read('git', ['tag', '--list', `v${version}`])) run('git', ['tag', `v${version}`])
    run('git', ['push', 'origin', 'master'])
    run('git', ['push', 'origin', `v${version}`])
    console.log(`\n✔ Released ${version}: ${pending.map(pkg => pkg.name).join(', ')}.`)
  } finally {
    // A dry run, or a release that failed its checks, leaves the version as it was.
    if (bump && !committed) run('git', ['checkout', '--', ...bumpedFiles()])
  }
}

main().catch(error => fail(error.message))
