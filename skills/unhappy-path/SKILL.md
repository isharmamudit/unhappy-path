---
name: unhappy-path
description: Audit and fix UI code that only handles the happy path. Use when reviewing, writing or finishing a component, screen, form or page — especially one an agent generated — to make sure loading, empty, error, offline, overflow, slow and unauthorised states are all handled, and that the thing is operable by keyboard and screen reader. Triggers on "review this component", "is this production ready", "handle errors", "add loading state", "why does this break when", or any UI that fetches data, submits a form or renders a list.
---

# Unhappy path

Generated UI is almost always written for the demo: data arrives, it is the
right shape, there is exactly enough of it, the network is fast, the user has
permission, and nothing fails. Real users meet the other states constantly, and
that is where interfaces fall apart.

Your job is to find the missing states and fix them — without bloating the
component or inventing product decisions that are not yours to make.

## How to work

1. **Read the component and list what can vary.** What does it fetch? What does
   it submit? What does it render a collection of? Every one of those is a
   branch that needs an answer.
2. **Check each state below** against the code. Most components are missing
   three to six of them.
3. **Report before you edit.** Say what is missing and what you propose, then
   make the changes. If there are more than about five, fix the ones that cause
   data loss or lock-out first.
4. **Do not invent copy for a product you do not understand.** Where a message
   needs real product knowledge, write a clearly marked placeholder and say so.

Never report a component as "production ready". Report what you checked and
what you changed. The person owns that judgement.

## The states

### 1. Loading — and there are two of them

The distinction almost every generated component misses: **the first load and a
refetch are not the same state.**

- **First load**, nothing to show yet → a skeleton that matches the real
  layout's dimensions. Not a centred spinner that collapses the container and
  shifts everything when content arrives.
- **Refetch** with stale data on screen → keep showing the old data, mark it
  subtly as refreshing. Never blank out content the user is reading.

Rules:

- Reserve the final dimensions. Layout shift when data lands is a bug.
- Under ~300ms, show nothing. A flash of skeleton is worse than a short wait.
- Over ~10s, say something more than a spinner — the user needs to know it is
  still alive and whether to wait.

### 2. Empty — and there are three of them

Treating all emptiness the same is the most common mistake after the loading
one, and the three cases need completely different copy:

| Case | What it means | What to show |
| --- | --- | --- |
| **Never had any** | New account, nothing created yet | Explain what this will hold, and the action that creates the first one |
| **Filtered to nothing** | Data exists, the query excluded it | Say the filter is the cause, offer to clear it. Never the new-user message |
| **Deliberately cleared** | User emptied it themselves | Acknowledge it; offer undo if the action is recent |

Showing "Create your first project!" to someone who typed a search term that
matched nothing is a tell that nobody thought about the state.

### 3. Error

An error state has to answer three questions: what failed, whether it is the
user's doing, and what to do next.

- **Distinguish retryable from terminal.** A network blip gets a Retry button.
  A 403 does not — retrying is futile and makes the user feel broken.
- **Keep the user's input.** The single worst failure in UI: a form errors and
  the typed data vanishes. Never clear fields on a failed submit.
- **Errors go next to what failed**, not only into a toast. Toasts disappear,
  are missed, and are not reachable by keyboard.
- **Never show the raw exception.** Stack traces and SQL in the UI are both a
  usability failure and an information leak.
- **Never swallow it silently.** An empty `catch` that renders nothing is worse
  than a crash, because nobody will ever report it.

Field-level validation belongs on the field, is announced to screen readers,
and moves focus to the first invalid field on submit.

### 4. Too much, and too long

Real data is uglier than fixtures.

- **Long strings.** A 200-character name with no spaces. Decide: truncate with
  a title attribute, wrap, or clamp — but decide. Unstyled overflow breaks
  layouts.
- **Large collections.** 10,000 rows in a `.map()` will hang the tab. Paginate
  or virtualise.
- **Zero-ish numbers.** Check 0, negative, and very large values. `0` is falsy,
  so `{count && <Badge/>}` renders a literal `0` on screen — a classic React
  bug worth grepping for specifically.
- **Missing optional fields.** Every optional field will be null for someone.
- **Narrow viewports and 200% zoom.** Both are the same problem, and WCAG
  requires the second.

### 5. Offline and slow

- Distinguish "request failed" from "you are offline" — `navigator.onLine` is a
  weak signal but better than blaming the server.
- In-flight requests need a timeout. A promise that never settles leaves a
  spinner forever.
- If the component writes, say what happened to the unsaved work.

### 6. Unauthorised and forbidden

- **401 and 403 are different.** Unauthenticated means sign in. Forbidden means
  signed in but not allowed — offering a login does nothing but confuse.
- Do not render an action the user cannot perform. If it must be visible, it is
  disabled *with a reason*, because a disabled control with no explanation is a
  dead end.

### 7. Interaction states

These are not accessibility extras; they are states like any other.

- **In-flight submit.** Disable the button and say what is happening. An
  undefended submit button will be double-clicked and will create two records.
- **Optimistic updates need a rollback path**, and the user must be told when
  the rollback happens.
- **Destructive actions** confirm, and say what is being destroyed, by name.
- **Focus must go somewhere sensible** after a dialog closes, a row is deleted
  or a step completes. Focus falling back to `<body>` strands keyboard users.
- **Everything clickable is keyboard-operable.** A `<div onClick>` is not. Use
  a real `<button>`.
- **State changes are announced.** A sighted user sees the list refresh; a
  screen reader user gets nothing without a live region.

## Anti-patterns

Fixes that look like diligence and are not:

- A spinner for every state, including ones that are not loading.
- `try/catch` wrapping everything, logging, and rendering the happy path anyway.
- Toast-only error reporting.
- `alert()` or `confirm()` in production code.
- A generic `<ErrorBoundary>` at the app root treated as the whole error story.
  It catches render crashes, not failed requests, and it is not a design.
- Adding `aria-label` to things that already have accessible names, which makes
  the output worse while looking thorough.

## Output

Report as a short table — state, status, what you did:

```
State            Status    Action
Loading (first)  missing   Added skeleton matching row height
Loading (refetch) missing  Kept stale rows, added refreshing indicator
Empty (none)     ok        —
Empty (filtered) missing   Added distinct message with Clear filters
Error            weak      Split retryable from 403; kept form input
Overflow         missing   Clamped title to 2 lines
Offline          n/a       No network dependency
Keyboard         missing   Replaced div onClick with button
```

Then the diff. Keep the component readable — if handling every state triples
its length, extract the state rendering rather than nesting six ternaries.

## Scope

This skill is about **states**, not visual design, performance tuning or
architecture. If the component has a deeper problem — fetching in a loop,
prop-drilling through eight levels — mention it once and stay on task.
