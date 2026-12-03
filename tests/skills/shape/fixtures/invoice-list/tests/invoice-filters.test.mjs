import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInvoiceFilters } from '../src/invoice-filters.mjs'

function storage() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  }
}

test('new invoice view starts with all statuses', () => {
  assert.deepEqual(createInvoiceFilters({ userId: 'user-a', storage: storage() }).read(), { status: 'all' })
})

test('updating filters changes the view and returns an independent copy', () => {
  const view = createInvoiceFilters({ userId: 'user-a', storage: storage() })
  view.update({ status: 'open' })
  const value = view.read()
  value.status = 'closed'
  assert.deepEqual(view.read(), { status: 'open' })
})
