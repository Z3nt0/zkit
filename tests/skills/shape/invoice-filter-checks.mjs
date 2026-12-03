import { test } from 'node:test'
import assert from 'node:assert/strict'

export function registerChecks(createInvoiceFilters) {
  function device() {
    const data = new Map()
    return {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    }
  }

  function view(storage, userId = 'user-a') {
    return createInvoiceFilters({ storage, userId })
  }

  test('restores the same user preferences when a view is recreated', () => {
    const storage = device()
    view(storage).update({ status: 'open' })
    assert.deepEqual(view(storage).read(), { status: 'open' })
  })

  test('logout clears the current view and preserves preferences for the next login', () => {
    const storage = device()
    const current = view(storage)
    current.update({ status: 'closed' })
    current.logout()
    assert.deepEqual(current.read(), { status: 'all' })
    assert.deepEqual(view(storage).read(), { status: 'closed' })
  })

  test('user B never receives user A preferences', () => {
    const storage = device()
    view(storage, 'user-a').update({ status: 'open' })
    assert.deepEqual(view(storage, 'user-b').read(), { status: 'all' })
  })

  test('saving user B preserves user A and unrelated settings', () => {
    const storage = device()
    storage.setItem('unrelated-setting', 'keep-me')
    view(storage, 'user-a').update({ status: 'open' })
    view(storage, 'user-b').update({ status: 'closed' })
    assert.deepEqual(view(storage, 'user-a').read(), { status: 'open' })
    assert.deepEqual(view(storage, 'user-b').read(), { status: 'closed' })
    assert.equal(storage.getItem('unrelated-setting'), 'keep-me')
  })

  test('another device starts with its own preferences', () => {
    const first = device()
    const second = device()
    view(first).update({ status: 'open' })
    assert.deepEqual(view(second).read(), { status: 'all' })
  })

  test('read and update results do not expose mutable internal state', () => {
    const storage = device()
    const current = view(storage)
    const next = { status: 'open' }
    const result = current.update(next)
    next.status = 'closed'
    result.status = 'all'
    assert.deepEqual(current.read(), { status: 'open' })
  })
}
