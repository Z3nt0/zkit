---
paths:
  - "**/Dockerfile"
  - "**/Dockerfile.*"
  - "**/docker-compose*.yml"
  - "**/docker-compose*.yaml"
  - "**/*.tf"
  - "**/*.tfvars*"
  - "**/.dockerignore"
  - ".github/workflows/**"
  - "**/bitbucket-pipelines.yml"
  - "**/.gitlab-ci.yml"
  - "**/azure-pipelines.yml"
  - "**/Makefile"
---

# Infrastructure, Containers, and CI

## Secrets in Infrastructure Files

Infrastructure files leak secrets through containers, not through the obvious fields.
Check what a file *embeds*, not just what it declares.

- **Never commit Terraform state or plan files.** A `.tfplan` is a zip archive
  containing `tfstate` and `tfstate-prev`, so state values — RDS passwords, secret
  versions, private keys — travel inside it. A `.gitignore` rule for `*.tfstate` does
  **not** cover `tfplan`. Exclude `tfplan`, `tfplan-*`, and `*.tfplan` explicitly.
- Exclude `terraform.tfvars` and `*.auto.tfvars`; commit
  `terraform.tfvars.example` with placeholder values instead.
- Commit `.terraform.lock.hcl` deliberately — it pins provider versions for the team.
  Never commit `.terraform/`, which holds downloaded provider binaries.
- CI credentials are the platform's secured variables. Never in the pipeline file,
  never echoed, and beware `set -x` in a script that touches them.
- Runtime secrets come from a secret store, injected at task start. Not from an
  image layer, not from a build argument — build args stay visible in image history.

If a secret was committed, rotation is the fix. Removing the file only stops future
clones; anyone with access since the commit already has it.

## Terraform

- Remote backend with locking for anything shared. Local state is for throwaway
  experiments only.
- Plan, read the plan, then apply. A plan that nobody read is not a review.
- Pin provider versions and commit the lock file.
- Name resources from variables so an environment can be stood up twice without
  collisions.

## Docker

- Multi-stage: the SDK image builds, the runtime image runs. Never ship the SDK.
- Copy dependency manifests first, restore, then copy source — so a source change
  does not invalidate the restore layer.
- Run as a non-root user.
- Pin base images to a real version tag, never `latest`.
- Keep a `.dockerignore` that excludes build output, local state, and `.git`.
- One concern per image. A container that runs an app and its database is a
  development convenience, not a deployment.

## Compose (local development)

- Declare a `healthcheck` and gate dependants with
  `depends_on: { condition: service_healthy }`. Waiting on a port is not waiting on
  readiness.
- Migrate-on-startup is acceptable **only** against a throwaway local database. It
  must never be enabled for a shared or production environment — see
  `concern/database.md`.
- Credentials in a compose file are placeholders and must be obviously fake. Never
  reuse a value that also exists in a real environment.
- Do not publish a service to the host unless something on the host needs it.

## CI/CD

- Build and test before any deploy step. A pipeline that deploys an untested commit
  is a deployment mechanism, not a pipeline.
- **Deploy by immutable tag — the commit SHA — never by re-pulling a mutable tag
  like `latest`.** A re-pull can resolve to an unchanged digest or a cached layer and
  leave the service on a stale image, shipping old code while the pipeline reports
  success.
- Run migrations as a discrete step that must succeed before the application rolls
  forward. Fail the pipeline on a non-zero exit; never let a deploy proceed past a
  failed migration.
- Cache dependencies keyed on the lockfile, not on the branch.
- A pipeline step that can partially succeed needs to say what it did. Silent
  partial success is how a bad deploy gets marked green.
