import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('../public/case-previews/', import.meta.url)

test('preview documents and styles resolve their resources inside the static bundle', () => {
  for (const folder of ['before', 'after', 'css']) {
    const directory = new URL(folder + '/', root)
    for (const name of readdirSync(directory)) {
      const file = new URL(name, directory)
      const source = readFileSync(file, 'utf8')
      const references = folder === 'css'
        ? source.matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/gi)
        : source.matchAll(/(?:src|href)="([^"]+)"/gi)
      for (const [, reference] of references) {
        if (reference.startsWith('#') || reference.startsWith('data:')) continue
        const asset = new URL(reference, file)
        assert.ok(asset.href.startsWith(root.href) && existsSync(asset), `${name} → ${reference}`)
      }
    }
  }
})
