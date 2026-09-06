# Repository Inspection

Use read-only discovery proportional to repository size and the intended task.

1. Locate instruction files, README files, `docs/`, specifications, ADRs, and architecture records.
2. Inspect Git status, current branch, recent history, and relevant existing changes without altering them.
3. Detect stack and commands from lockfiles, manifests, solution/project files, Makefiles, and CI workflows. Never switch package managers.
4. Map source and test structure, runtime entry points, module ownership, dependency direction, public contracts, and external integrations.
5. Trace the task-relevant request and data path. Include authentication, authorization, tenant/ownership context, validation, transactions, persistence, migrations, caching, jobs, and failure handling when present.
6. Sample recurring naming, error, testing, and migration conventions from representative files. Mark a convention as demonstrated only when repeated or explicitly configured.

Do not install dependencies, generate files, checkout branches, stash changes, or run commands that mutate persistent state during analysis.
