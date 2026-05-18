# Project Conventions

## Table of Contents

- [Issue Conventions](#issue-conventions)
- [Branch Conventions](#branch-conventions)
- [Commit Conventions](#commit-conventions)
- [Pull Request Conventions](#pull-request-conventions)
- [Workflow Summary](#workflow-summary)

---

## Issue Conventions

### Title Format

```
[TYPE] Short description of the task
```

### Types

| Type     | Usage                                     |
| -------- | ----------------------------------------- |
| `FEAT`   | New feature or functionality              |
| `FIX`    | Small or targeted fix                     |
| `BUG`    | Something broken or not working correctly |
| `CHORE`  | Maintenance, config, dependencies         |
| `DOCS`   | Documentation changes                     |
| `TEST`   | Adding or fixing tests                    |
| `HOTFIX` | Urgent fix needed in production           |

### Examples

```
[FEAT] Add user authentication with JWT
[BUG] Login button unresponsive on mobile
[FIX] Correct typo in error message
[CHORE] Add missing axios dependency to package.json
[DOCS] Update README with setup instructions
[TEST] Add unit tests for auth service
[HOTFIX] Patch critical SQL injection vulnerability
```

### Issue Body Template

```
## Description
Brief explanation of the task or problem.

## Changes
- List of expected changes

## Notes
Any additional context or considerations.
```

---

## Branch Conventions

### Format

```
type/issue-number-short-description
```

### Rules

- Always **lowercase**
- Use **hyphens** instead of spaces or underscores
- Keep the description **short** (3–5 words)
- Always include the **issue number**

### Examples

```
feat/12-user-authentication
bug/17-login-button-mobile
fix/22-error-message-typo
chore/3-add-missing-axios
docs/9-update-readme
test/31-auth-service-unit-tests
hotfix/45-sql-injection-patch
```

---

## Commit Conventions

Follows the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
type(scope): short description
```

### Types

| Type       | Usage                                   |
| ---------- | --------------------------------------- |
| `feat`     | New feature                             |
| `fix`      | Bug or targeted fix                     |
| `chore`    | Maintenance or config tasks             |
| `docs`     | Documentation only changes              |
| `test`     | Adding or updating tests                |
| `hotfix`   | Urgent production fix                   |
| `refactor` | Code change that neither fixes nor adds |
| `style`    | Formatting, missing semicolons, etc.    |

### Examples

```
feat(auth): add JWT token validation
fix(ui): correct error message typo
chore(deps): add missing axios to package.json
docs(readme): update local setup instructions
test(auth): add unit tests for login service
hotfix(db): patch SQL injection in user query
```

---

## Pull Request Conventions

### Title Format

```
type(scope): short description
```

The PR title should mirror the main commit message.

### Body Template

```
## Description
Brief summary of what this PR does.

## Changes
- List of changes made

## Notes
Any context, screenshots, or considerations.
```

### Linking Issues

Use the **Development** section on GitHub to formally link the issue to the PR.
This ensures the issue auto-closes when the PR is merged.

---

## Workflow Summary

```
1. Create issue        →  [FEAT] Add dark mode toggle
2. Create branch       →  feat/55-add-dark-mode-toggle
3. Work & commit       →  feat(ui): add dark mode toggle
4. Push & open PR      →  feat(ui): add dark mode toggle
5. Link issue via PR   →  Development section on GitHub
6. Merge               →  issue auto-closes ✅
```
