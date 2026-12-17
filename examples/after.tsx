// The same component with the states handled. Longer, but the extra length is
// almost entirely the branches that were missing — the happy path is unchanged.
//
// Presentational helpers (Empty, Callout, Spinner, MemberSkeleton) and the
// actions (openProfile, removeMember, invite, clearQuery, showMore,
// confirmRemoval) are elided; they are ordinary components and calls.

import { useEffect, useRef, useState } from "react";

type Member = { id: string; name: string; email: string; role: string };
type Result =
  | { status: "loading" }
  | { status: "refreshing"; members: Member[] }
  | { status: "ready"; members: Member[] }
  | { status: "error"; retryable: boolean; message: string };

export function TeamMembers({ teamId, query }: { teamId: string; query: string }) {
  const [result, setResult] = useState<Result>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  const seen = useRef(false);

  useEffect(() => {
    // Abort in-flight work so out-of-order responses can't overwrite newer ones.
    const ac = new AbortController();
    const timeout = setTimeout(() => ac.abort("timeout"), 15000);

    setResult((prev) =>
      prev.status === "ready"
        ? { status: "refreshing", members: prev.members }  // keep what's on screen
        : { status: "loading" }
    );

    fetch(`/api/teams/${teamId}/members?q=${encodeURIComponent(query)}`, {
      signal: ac.signal
    })
      .then(async (r) => {
        if (r.status === 401) throw new HttpError("Please sign in again.", false);
        if (r.status === 403) throw new HttpError("You don't have access to this team.", false);
        if (!r.ok) throw new HttpError("Couldn't load members.", true);
        return (await r.json()) as Member[];
      })
      .then((members) => {
        seen.current = true;
        setResult({ status: "ready", members });
      })
      .catch((err) => {
        // Superseded by a newer query — not an error worth showing.
        if (ac.signal.aborted && ac.signal.reason !== "timeout") return;
        setResult({
          status: "error",
          retryable: err instanceof HttpError ? err.retryable : true,
          message:
            err instanceof HttpError ? err.message : "Couldn't reach the server."
        });
      })
      .finally(() => clearTimeout(timeout));

    return () => ac.abort();
  }, [teamId, query, nonce]);

  if (result.status === "loading") {
    // Skeleton matches the real row height, so nothing shifts when data lands.
    return <MemberSkeleton rows={5} />;
  }

  if (result.status === "error") {
    return (
      <Callout tone="error">
        <p>{result.message}</p>
        {result.retryable && (
          <button onClick={() => setNonce((n) => n + 1)}>Try again</button>
        )}
      </Callout>
    );
  }

  const members = result.members;

  // The three empty cases, which need different messages.
  if (members.length === 0) {
    return query ? (
      <Empty
        title={`No members match “${query}”`}
        action={<button onClick={clearQuery}>Clear search</button>}
      />
    ) : (
      <Empty
        title="No one here yet"
        body="Invite a teammate to get started."
        action={<button onClick={invite}>Invite someone</button>}
      />
    );
  }

  return (
    <div aria-busy={result.status === "refreshing"}>
      <h2>
        Team members ({members.length})
        {result.status === "refreshing" && <Spinner size="sm" aria-label="Refreshing" />}
      </h2>

      {/* Announce changes for anyone not watching the list repaint. */}
      <p className="sr-only" role="status">
        {members.length} members
      </p>

      <ul>
        {members.slice(0, PAGE).map((m) => (
          <li key={m.id}>
            {/* A real button: focusable, Enter/Space work, announced as a control. */}
            <button className="row" onClick={() => openProfile(m.id)}>
              <span className="name clamp-1">{m.name}</span>
              <span className="email clamp-1">{m.email}</span>
            </button>
            <RemoveMember member={m} />
          </li>
        ))}
      </ul>

      {members.length > PAGE && (
        <button onClick={showMore}>Show {members.length - PAGE} more</button>
      )}
    </div>
  );
}

// Destructive action: confirms by name, disables while in flight so it can't
// be double-submitted, and surfaces failure next to the control.
function RemoveMember({ member }: { member: Member }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  async function onRemove() {
    if (!(await confirmRemoval(member.name))) return;
    setBusy(true);
    setFailed(null);
    try {
      await removeMember(member.id);
    } catch {
      setFailed(`Couldn't remove ${member.name}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button onClick={onRemove} disabled={busy}>
        {busy ? "Removing…" : "Remove"}
      </button>
      {failed && <span role="alert">{failed}</span>}
    </>
  );
}

class HttpError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
  }
}

const PAGE = 50;
