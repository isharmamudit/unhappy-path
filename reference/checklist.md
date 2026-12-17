# The checklist

A condensed pass. The reasoning is in [`SKILL.md`](../SKILL.md).

## Loading
- [ ] First load shows a skeleton at the real dimensions, not a collapsing spinner
- [ ] Refetch keeps existing content on screen
- [ ] Nothing flashes for requests under ~300ms
- [ ] Something reassuring appears past ~10s
- [ ] No layout shift when data arrives

## Empty
- [ ] "Never had any" explains the feature and offers the first action
- [ ] "Filtered to nothing" names the filter and offers to clear it
- [ ] The two are not the same component

## Error
- [ ] Every fetch has a catch
- [ ] `response.ok` is checked before parsing
- [ ] Retryable and terminal errors look different
- [ ] 401 and 403 are handled separately
- [ ] Form input survives a failed submit
- [ ] Errors appear next to what failed, not only in a toast
- [ ] No raw exceptions, stack traces or SQL in the UI
- [ ] No silent catch

## Volume and shape
- [ ] Long unbroken strings are clamped or wrapped
- [ ] Large collections are paginated or virtualised
- [ ] `0`, negatives and very large numbers render correctly
- [ ] No `{count && <X/>}` rendering a stray zero
- [ ] Optional fields tested as null
- [ ] Works at 320px wide and at 200% zoom

## Network
- [ ] Offline is distinguished from server failure
- [ ] Requests time out
- [ ] Out-of-order responses can't overwrite newer ones
- [ ] Unsaved work is accounted for

## Permission
- [ ] Unauthenticated offers sign-in; forbidden does not
- [ ] Unavailable actions are hidden, or disabled with a reason

## Interaction
- [ ] Submit disables while in flight
- [ ] Double submission can't create duplicates
- [ ] Optimistic updates can roll back, visibly
- [ ] Destructive actions confirm, naming the target
- [ ] Focus moves somewhere sensible after dialogs, deletions, step changes
- [ ] No `<div onClick>` — real buttons
- [ ] Changes are announced to screen readers
