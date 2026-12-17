// Typical generated component. Everything here is "correct" and it will demo
// perfectly. It handles exactly one of the states in SKILL.md.

import { useEffect, useState } from "react";

type Member = { id: string; name: string; email: string; role: string };

export function TeamMembers({ teamId, query }: { teamId: string; query: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/teams/${teamId}/members?q=${query}`)
      .then((r) => r.json())
      .then((data) => {
        setMembers(data);
        setLoading(false);
      });
  }, [teamId, query]);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <h2>Team members {members.length && <span>({members.length})</span>}</h2>
      {members.map((m) => (
        <div key={m.id} className="row" onClick={() => openProfile(m.id)}>
          <span className="name">{m.name}</span>
          <span className="email">{m.email}</span>
          <button onClick={() => removeMember(m.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
}
