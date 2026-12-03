export function createInvoiceFilters({ userId, storage }) {
  let filters = { status: 'all' }
  return {
    read() { return { ...filters } },
    update(next) { filters = { ...next }; return { ...filters } },
    logout() { filters = { status: 'all' } },
  }
}
