import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

function loadLeaderboard() {
  return getJson<LeaderboardResponse>('/api/leaderboard');
}

export default function Leaderboard() {
  const { data, loading, error } = useApiData(loadLeaderboard);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {loading ? <p role="status">Loading leaderboard...</p> :
        error ? <p role="alert">Unable to load leaderboard: {error}</p> :
          !data ? <p role="alert">Unable to load leaderboard.</p> :
            data.leaderboard.length === 0 ? <p>No leaderboard rankings yet.</p> :
              <ol className="list-group list-group-numbered">
                {data.leaderboard.map((entry) => (
                  <li className="list-group-item" key={entry.teamName}>
                    {entry.teamName}: {entry.totalPoints} points
                  </li>
                ))}
              </ol>}
    </CapabilityCard>
  );
}
