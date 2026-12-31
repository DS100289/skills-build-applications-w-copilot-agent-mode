import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type Team = { _id?: string; name: string; mascot?: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const { data, loading, error } = useApiData<TeamsResponse>('/api/teams');

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {loading ? <p role="status">Loading teams...</p> :
        error ? <p role="alert">Unable to load teams: {error}</p> :
          !data ? <p role="alert">Unable to load teams.</p> :
            data.teams.length === 0 ? <p>No teams yet.</p> :
              <ul className="list-group">
                {data.teams.map((team) => (
                  <li className="list-group-item" key={team._id ?? team.name}>
                    <strong>{team.name}</strong>{team.mascot ? ` — ${team.mascot}` : ''}
                    <p className="mb-0">Members: {team.members.join(', ') || 'None'}</p>
                  </li>
                ))}
              </ul>}
    </CapabilityCard>
  );
}
