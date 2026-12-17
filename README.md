<h1 align="center">unhappy-path</h1>

<p align="center">
  <b>An agent skill for the states nobody writes.</b><br />
  Loading, empty, error, offline, overflow, unauthorised — and whether the thing
  works with a keyboard.
</p>

<p align="center">
  <img alt="Agent skill" src="https://img.shields.io/badge/agent-skill-1f6feb" />
  <img alt="Works with" src="https://img.shields.io/badge/Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor-lightgrey" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue" />
  <img alt="Day 2 of 365" src="https://img.shields.io/badge/365%20challenge-day%202-6f42c1" />
</p>

---

## The problem

Ask an agent for a component and you get something that works. Data arrives, it
is the right shape, there is exactly enough of it, the request succeeds, the
user has permission, and nothing is null.

Then it meets production, where a list is empty, a name is 200 characters, the
request 403s, the user is on a train, and someone double-clicks Submit.

The happy path is maybe a fifth of the work. Agents write that fifth very well
and skip the rest — not because they can't, but because nothing asked them to.
This skill asks.

## What it checks

Seven state families, roughly forty checks:

| | |
| --- | --- |
| **Loading** | First load vs refetch — they are different states and conflating them blanks the screen while someone is reading |
| **Empty** | Never-had-any vs filtered-to-nothing vs deliberately cleared — three cases, three messages |
| **Error** | Retryable vs terminal, 401 vs 403, keeping the user's typed input, no raw stack traces |
| **Volume** | Long strings, huge collections, zero and negative numbers, null optionals, 320px, 200% zoom |
| **Network** | Offline vs server failure, timeouts, out-of-order responses |
| **Permission** | Hidden vs disabled-with-a-reason |
| **Interaction** | In-flight submits, double submission, optimistic rollback, focus management, keyboard operability, screen-reader announcements |

The full list is in [`reference/checklist.md`](reference/checklist.md). The
reasoning behind each is in [`SKILL.md`](SKILL.md).

## A worked example

[`examples/before.tsx`](examples/before.tsx) is an ordinary generated component —
a team member list. It is correct, it demos perfectly, and it has **twelve**
problems. Three worth calling out:

```jsx
<h2>Team members {members.length && <span>({members.length})</span>}</h2>
```

When the list is empty, `members.length` is `0`. Zero is falsy, so React renders
the number itself — a stray **0** sitting next to the heading. This ships
constantly.

```jsx
fetch(url).then(r => r.json()).then(data => { setMembers(data); setLoading(false); })
```

No `.catch()`. A failed request never clears `loading`, so the user gets a
spinner that spins forever. And `r.ok` is never checked, so a 500 returning an
HTML error page is handed to `JSON.parse`.

```jsx
<div className="row" onClick={() => openProfile(m.id)}>
```

Not focusable, not reachable by Tab, does not respond to Enter or Space.
Invisible to anyone not using a mouse.

The twelfth is a race condition: each keystroke fires a request, responses
settle in any order, and a stale one can overwrite a newer one. You will not
find that by reading the component — you find it by having a list of what to
look for.

[`examples/after.tsx`](examples/after.tsx) is the same component with the states
handled, and [`examples/notes.md`](examples/notes.md) is the full findings table.

## Install

**Claude Code** — as a plugin:

```bash
/plugin marketplace add isharmamudit/unhappy-path
```
```bash
/plugin install unhappy-path@unhappy-path
```

**Codex:**

```bash
codex plugin marketplace add isharmamudit/unhappy-path
```
```bash
codex plugin add unhappy-path@unhappy-path
```

**Any agent that reads a `SKILL.md`** — clone it where your tool looks for
skills:

```bash
git clone https://github.com/isharmamudit/unhappy-path.git ~/.claude/skills/unhappy-path
```

`SKILL.md` sits at the repo root for exactly this reason, with an identical copy
at `skills/unhappy-path/SKILL.md` for plugin installs. CI fails if the two drift.

## Use it

It should trigger on its own when you ask for a review. Otherwise, be direct:

```
Check this component against the unhappy path.
```
```
What states am I missing here?
```
```
Run the unhappy-path checklist on src/components/TeamMembers.tsx
```

You get a table of what was checked, what was missing and what changed, then the
diff:

```
State             Status    Action
Loading (first)   missing   Added skeleton matching row height
Loading (refetch) missing   Kept stale rows, added refreshing indicator
Empty (none)      ok        —
Empty (filtered)  missing   Added distinct message with Clear filters
Error             weak      Split retryable from 403; kept form input
Overflow          missing   Clamped title to 2 lines
Keyboard          missing   Replaced div onClick with button
```

## Deliberate omissions

It will not tell you a component is "production ready" — it reports what it
checked and what it changed, and that judgement stays yours.

It stays on states. Visual design, performance tuning and architecture are out
of scope; if something deeper is wrong it says so once and moves on.

Where a message needs product knowledge it does not have, it writes a marked
placeholder rather than inventing copy for your product.

It is React-first in its examples, because that is where the idioms differ
(`&&` rendering, effect races). The states themselves are framework-agnostic and
the skill applies to Vue, Svelte or server-rendered HTML unchanged.

## Contributing

Missing a state? Open a PR against [`SKILL.md`](SKILL.md) and
[`reference/checklist.md`](reference/checklist.md). The bar is that it should be
a state real users hit and generated code reliably forgets — specific enough to
check, not a general code-quality opinion.

## Layout

```
unhappy-path/
├── SKILL.md                     # the skill itself
├── skills/unhappy-path/         # identical copy, for plugin installs
├── reference/checklist.md       # the condensed pass
├── examples/
│   ├── before.tsx               # an ordinary generated component
│   ├── after.tsx                # the same one, states handled
│   └── notes.md                 # all twelve findings
├── .claude-plugin/              # plugin + marketplace manifests
└── scripts/sync-skill.sh        # keeps the two SKILL.md copies identical
```

## About

Day **2** of a 365-day build streak. Day 1 was
[Quintle](https://github.com/isharmamudit/quintle), a word game.

## License

[MIT](LICENSE)
