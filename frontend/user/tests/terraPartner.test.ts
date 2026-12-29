import test from 'node:test'
import assert from 'node:assert/strict'
import { resolvePartner } from '../src/templates/terra/partner.ts'

const defaultName = 'Stable AI'
const config = {
  name: 'Shop',
  logo: '/uploads/shop.png',
  category_overrides: {
    '7': { name: 'Partner' },
    '8': { enabled: false, name: 'Hidden' },
    '9': { logo: '/uploads/other.png' },
  },
}

test('legacy Terra sites keep the built-in icon until the brand is replaced', () => {
  const original = { name: defaultName, logo: '', builtin: true }
  assert.deepEqual(resolvePartner(undefined, 7, defaultName), original)
  assert.deepEqual(resolvePartner({ name: defaultName, logo: '' }, 7, defaultName), original)
  assert.equal(resolvePartner({ name: defaultName, logo: '/logo.png' }, 7, defaultName)?.builtin, false)
})

test('a category replaces both parts of the mark; other products keep the site default', () => {
  assert.deepEqual(resolvePartner(config, 7, defaultName), { name: 'Partner', logo: '', builtin: false })
  assert.deepEqual(resolvePartner(config, '9', defaultName), { name: '', logo: '/uploads/other.png', builtin: false })
  assert.deepEqual(resolvePartner(config, 99, defaultName), { name: 'Shop', logo: '/uploads/shop.png', builtin: false })
})

test('hiding a category never restores the site brand and the master switch hides all overrides', () => {
  assert.equal(resolvePartner(config, 8, defaultName), null)
  assert.equal(resolvePartner({ ...config, enabled: false }, 7, defaultName), null)
  assert.equal(resolvePartner({ name: ' ', logo: '' }, 7, defaultName), null)
})
