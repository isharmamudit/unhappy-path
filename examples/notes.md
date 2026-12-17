# What the skill finds in `before.tsx`

Twelve problems, none of which show up in a demo.

| # | State | Problem |
| --- | --- | --- |
| 1 | Loading (first) | A bare spinner. No dimensions reserved, so everything shifts when rows land. |
| 2 | Loading (refetch) | Typing in the search box flips `loading` back on and blanks the list the user is reading. |
| 3 | Error | No `.catch()` at all. A failed request leaves `loading` true forever — a permanent spinner. |
| 4 | Error | `r.json()` throws on an HTML error page. `r.ok` is never checked, so a 500 is parsed as data. |
| 5 | Empty (none) | A new team renders an empty heading and nothing else. |
| 6 | Empty (filtered) | A search matching nothing is indistinguishable from an empty team. |
| 7 | Overflow | `{members.length && ...}` renders a literal **0** next to the heading when the list is empty. |
| 8 | Overflow | A long name or email has no clamp and will break the row layout. |
| 9 | Overflow | 5,000 members all render at once. |
| 10 | Keyboard | The row is a `<div onClick>` — not focusable, not operable by keyboard. |
| 11 | Destructive | Remove fires immediately, with no confirmation and no undo. |
| 12 | Race | Fast typing resolves responses out of order; a stale response can overwrite a newer one. |

Number 7 is the one worth internalising. `members.length` is `0`, which is
falsy, so React renders the number `0` into the DOM rather than skipping the
branch. It looks like a stray zero and it ships constantly.

Number 12 is the one nobody catches by reading. Each keystroke starts a request;
they can settle in any order, so the list can end up showing results for a query
the user has already changed. The fix is an `AbortController` keyed to the
effect.
