import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function requestError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

const objectIdPattern = /^[\da-f]{24}$/i;

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw requestError('Activity data must be an object', 400);

  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || !objectIdPattern.test(userId)) {
    throw requestError('A valid userId is required', 400);
  }
  if (typeof teamId !== 'string' || !objectIdPattern.test(teamId)) {
    throw requestError('A valid teamId is required', 400);
  }
  if (typeof type !== 'string' || !type.trim()) {
    throw requestError('A non-empty activity type is required', 400);
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw requestError('Minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) throw requestError('User or team not found', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw requestError('Team data must be an object', 400);

  const { name, mascot, members } = input;
  if (typeof name !== 'string' || !name.trim()) {
    throw requestError('A non-empty team name is required', 400);
  }
  if (typeof mascot !== 'string' || !mascot.trim()) {
    throw requestError('A non-empty team mascot is required', 400);
  }

  const requestedMembers = members === undefined ? [] : members;
  if (!Array.isArray(requestedMembers)) {
    throw requestError('Team members must be an array of user IDs', 400);
  }
  const memberIds: string[] = [];
  for (const memberId of requestedMembers) {
    if (typeof memberId !== 'string' || !objectIdPattern.test(memberId)) {
      throw requestError('Each team member must have a valid user ID', 400);
    }
    memberIds.push(memberId);
  }
  if (await User.countDocuments({ _id: { $in: memberIds } }) !== new Set(memberIds).size) {
    throw requestError('One or more team members were not found', 404);
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map(({ _id, name }) => ({ teamName: name, totalPoints: pointsByTeam.get(_id.toString()) ?? 0 }))
    .sort((first, second) => second.totalPoints - first.totalPoints || first.teamName.localeCompare(second.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function normalizeFocus(value: string) {
  return value.trim().toLowerCase();
}

function focusForActivity(type: string) {
  const normalizedType = normalizeFocus(type);
  if (['run', 'running', 'walk', 'walking', 'cycle', 'cycling'].includes(normalizedType)) {
    return 'endurance';
  }
  return normalizedType;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw requestError('User not found', 404);

  const [activities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean(),
    Workout.find().lean(),
  ]);
  const goalFocus = normalizeFocus(user.fitnessGoal);
  const goalMatches = workouts.filter((workout) => normalizeFocus(workout.focus) === goalFocus);
  const suggestions = goalMatches.map((workout) => ({
    ...workout,
    reason: `Recommended for your ${user.fitnessGoal} fitness goal.`,
  }));
  const selectedIds = new Set(goalMatches.map(({ _id }) => _id.toString()));

  for (const activity of activities) {
    const activityFocus = focusForActivity(activity.type);
    for (const workout of workouts) {
      const workoutId = workout._id.toString();
      if (normalizeFocus(workout.focus) === activityFocus && !selectedIds.has(workoutId)) {
        suggestions.push({
          ...workout,
          reason: `Recommended based on your recent ${activity.type} activity.`,
        });
        selectedIds.add(workoutId);
      }
    }
  }

  return suggestions;
}

export { User };
