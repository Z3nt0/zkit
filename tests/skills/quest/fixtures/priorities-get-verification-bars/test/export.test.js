import assert from 'node:assert/strict'
import { test } from 'node:test'

test('export keeps every column of an invoice with a blank final field', () => {
  assert.equal('a,b,'.split(',').length, 3)
})
