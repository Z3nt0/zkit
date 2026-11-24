# Architecture Selection

Choose the smallest shape that carries the requirements:

| Shape | Use when |
| --- | --- |
| Single project | one bounded feature set with little domain behavior |
| Layered API/Core/Data | meaningful domain logic without a handler per use case |
| Clean architecture with vertical CQRS | many permissioned, audited, tenant-scoped use cases |
| Modular monolith | multiple business areas with genuinely separate ownership |

Microservices require a concrete boundary such as independent scaling, release
cadence, regulatory isolation, or team ownership. CQRS does not imply event sourcing,
separate databases, queues, or services.

Identify module and data ownership, dependency direction, synchronous and
asynchronous boundaries, authorization and tenant enforcement points, transaction and
consistency boundaries, external-system failure modes, and the cost of the chosen
layer count.

Include the concrete architecture in the scaffold plan and obtain explicit confirmation before scaffolding, including for a single project or prototype.
