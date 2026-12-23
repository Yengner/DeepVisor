# DeepVisor

Next.js App Router app with Supabase and Meta Ads. Node 24.

## Check your work
- Everything: `scripts/ci.sh`
- One section: `scripts/ci.sh typecheck`
- One test file: `npx vitest run path/to/file.test.ts`
- Run the full script before saying you're done, and show the result.

## Where code goes
- `src/app`: pages and API routes. Keep them thin.
- `src/lib/server`: server-only code. Never import it into client components.
- `src/lib/shared`: browser-safe types and calculations.
- `src/modules/<name>`: backend code for one feature (reports so far). From outside, import only its `server.ts` or `shared.ts`; `pdf.ts` is for API routes.
- Look for existing code before adding a file or helper.
- Read `docs/ARCHITECTURE.md` before moving code or adding a folder.

## Scope
- Change only what the task needs. List other problems, don't fix them.
- Don't mix moving code with changing behavior.
- If a change affects a second feature, say so before continuing.

## Never
- Skip, delete, or weaken a test or an architecture rule to pass CI.
- Trust an ID from the browser as proof of access.
- Use the Supabase admin client without checking business access first.
- Edit an existing migration. Add a new one.
- Run migrations on a remote database, or turn on ad writes, without asking.
- Show missing data as zero.
- Log secrets or put them in `NEXT_PUBLIC_*` variables.

## Git
- Branch from `main`: `feat/...`, `fix/...`, `ci/...`
- Commit messages: `feat: ...`, `fix: ...`
- Don't push or merge unless asked.

## When you finish
Report what changed, the check results, and any remaining risks.

- Use plan mode for changes that touch more than one feature,
  the database, auth, or anything that writes to Meta.
- Ask when a requirement is unclear. Don't guess.