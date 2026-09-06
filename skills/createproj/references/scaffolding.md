# Safe Scaffolding

## Before Mutation

1. Resolve the absolute destination path.
2. Reject the user profile root, drive root, existing repository root, or ambiguous
   computed path as a new-project destination.
3. Inspect an existing destination read-only. A non-empty directory requires a user
   decision to integrate or choose another path.
4. Verify current primary documentation for every scaffold CLI and material library.
5. Verify required tools and versions locally.
6. Present exact scaffold commands, dependencies, generated surfaces, and verification
   commands in the approval package.

## After Approval

1. Create the exact approved directory.
2. Run official scaffold commands without replacing the selected package manager.
3. Add only approved dependencies.
4. Generate the project-specific documents defined in `repository-docs.md`.
5. Initialize Git only if the destination is not already inside another work tree.
6. Inspect generated files and remove only confirmed scaffold debris.
7. Find commands from manifests, solution/project files, Makefiles, or CI.
8. Build, run targeted and full tests, then lint, typecheck, and formatting checks when
   configured.
9. Inspect `git status` and generated changes before reporting completion.

Do not create a remote repository, push, deploy, provision cloud resources, execute
migrations against shared data, or store credentials unless separately requested and
authorized.
