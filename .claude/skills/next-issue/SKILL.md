---
name: next-issue
description: List the repository's open GitHub issues and recommend which one to work on next. Use when the user asks to list issues, pick/recommend a next issue or task, or asks what to work on next.
---

# List open issues and recommend the next one

## Steps

1. **Resolve the repository.** Do NOT assume the GitHub username of the authenticated user is the repo owner. Read the remote instead:

   ```
   git config --get remote.origin.url
   ```

   Parse `owner/repo` from the URL (handles both `git@github.com:owner/repo.git` and `https://github.com/owner/repo.git`).

2. **Fetch open issues** with the GitHub tools: `list_issues` with `state: OPEN` for the resolved `owner/repo`. Use `fields` to trim the response (`number, title, state, created_at, updated_at, user, comments`), and paginate with `perPage: 10` if needed. Read the full `body` of any issue you intend to recommend so the recommendation is grounded in its actual acceptance criteria.

3. **Optionally fetch recently closed issues** (`state: CLOSED`) for context on what was just finished — recently closed issues make the next recommendation sharper (e.g. avoid recommending work that was just completed, or spot a natural follow-up).

4. **Present the open issues as a table**: number (linked to `https://github.com/owner/repo/issues/N`), title, created date, and status. Keep it compact — one row per issue.

5. **Recommend exactly one issue.** Rank them by these criteria, in order:
   - **Recently created or updated** — the user's current focus usually lives in the newest issues.
   - **Foundational for other issues** — prefer work that unblocks or feeds into other open issues (check bodies for "Related", "depends on", "split from", or shared acceptance criteria).
   - **Manageable scope** — prefer issues that touch few files and can be validated locally with the project's own commands (see CLAUDE.md) over ones needing external setup, credentials, or infrastructure.
   - **Lowest risk** — prefer data/refactor changes over architectural changes or things requiring secrets or store credentials.

6. **Justify the recommendation** with concrete reasoning tied to this repo (cite the issue bodies, CLAUDE.md commands, and dependencies between issues), and give a short "how to get started" sketch for the recommended issue.

7. **End by offering to start** on the recommended issue, and note the alternatives if the user disagrees — but make one clear recommendation, not a menu.

## Output format

- A table of all open issues, then a `## Recommendation: #N — title` section with numbered justification and a getting-started sketch.
- Never invent issue numbers or titles — everything must come from the `list_issues` result.
- If there are no open issues, say so and suggest creating one.
