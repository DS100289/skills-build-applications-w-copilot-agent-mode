import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../hooks/useApiData.js';

type WorkoutSuggestion = { _id?: string; title: string; reason: string };
type WorkoutResponse = { suggestions: WorkoutSuggestion[] };

const userEmail = 'mona@example.com';

export default function Workouts() {
  const path = `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`;
  const { data, loading, error } = useApiData<WorkoutResponse>(path);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {loading ? <p role="status">Loading workout suggestions...</p> :
        error ? <p role="alert">Unable to load workout suggestions: {error}</p> :
          !data ? <p role="alert">Unable to load workout suggestions.</p> :
            data.suggestions.length === 0 ? <p>No workout suggestions yet.</p> :
              <ul className="list-group">
                {data.suggestions.map((suggestion, index) => (
                  <li className="list-group-item" key={suggestion._id ?? `${suggestion.title}-${index}`}>
                    <strong>{suggestion.title}</strong>
                    <p className="mb-0">{suggestion.reason}</p>
                  </li>
                ))}
              </ul>}
    </CapabilityCard>
  );
}
