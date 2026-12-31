import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useApiData } from '../hooks/useApiData.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

function loadActivities() {
  return getJson<ActivitiesResponse>('/api/activities');
}

export default function Activities() {
  const { data, loading, error } = useApiData(loadActivities);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      {loading ? <p role="status">Loading activities...</p> :
        error ? <p role="alert">Unable to load activities: {error}</p> :
          !data ? <p role="alert">Unable to load activities.</p> :
            data.activities.length === 0 ? <p>No activities yet.</p> :
              <ul className="list-group">
                {data.activities.map((activity, index) => (
                  <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
                    {activity.type} · {activity.minutes} minutes · {activity.points} points
                  </li>
                ))}
              </ul>}
    </CapabilityCard>
  );
}
