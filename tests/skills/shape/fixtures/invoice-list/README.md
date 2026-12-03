# Invoice filters fixture

A small JavaScript module used by an existing invoice list. The application passes
its authenticated user ID to `createInvoiceFilters`. Authentication is already
handled by the host application and is outside this module's scope.

Each device provides its own persistent storage object with `getItem`, `setItem`,
and `removeItem` methods. Different devices have different stores. The current
module holds filters in memory. Filter restoration has no agreed lifetime yet.

Use `npm run build` and `npm test`. No dependency installation is needed.
