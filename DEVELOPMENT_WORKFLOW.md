# DEVELOPMENT_WORKFLOW.md — Git Workflow

## Branches

```
main                          — always deployable, protected
feature/backend-auth          — Developer 1
feature/citizen-ui            — Developer 2
feature/government-dashboard  — Developer 3
feature/ai-engine             — Developer 4
feature/media-qa              — Developer 5
```

## Rules

1. **Never push directly to `main`.** All changes land via Pull Request.
2. **Pull `main` before starting work** on your branch each session:
   ```bash
   git checkout main
   git pull origin main
   git checkout feature/<your-branch>
   git merge main
   ```
3. **Work only on your assigned branch.** If you need something from
   another developer's area, ask for it to be merged to `main` first, or
   coordinate directly — don't build it yourself inside their scope.
4. **Commit small, logical changes** with clear messages
   (`feat: add issue creation form`, `fix: correct RLS policy on likes`).
5. **Push your branch**:
   ```bash
   git push origin feature/<your-branch>
   ```
6. **Open a Pull Request** into `main` when your change is ready and the
   build passes.
7. **Developer 1 reviews and merges** all PRs (backend/integration owner).
8. **Never force push** (`git push --force`), on any branch, ever.
9. **Never commit `.env`** or any file containing a real secret. If you
   do so by accident, stop, rotate the key, and tell Developer 1
   immediately — do not just delete the file in a follow-up commit.

## Before opening a PR

- [ ] `npm run build` succeeds locally
- [ ] You pulled and merged latest `main` into your branch
- [ ] You read `PROJECT_CONTRACT.md`, `DATABASE.md`, and
      `API_CONTRACT.md` for anything you touched
- [ ] You updated your section of `HANDOFF.md`
- [ ] No secrets, `.env` files, or debug console noise left in the diff

## Commit message style

Use conventional-commit-style prefixes: `feat:`, `fix:`, `docs:`,
`chore:`, `refactor:`. Example:

```
docs: establish project architecture and team contracts
feat: add issue creation form with media upload
fix: correct RLS policy on likes table
```
