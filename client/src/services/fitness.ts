import { api } from '../lib/api';
import type { MeasurementEntry, PersonalRecord, WeightEntry, WorkoutPlan, WorkoutSession, WorkoutTemplate, Exercise } from '../types';

export const fitnessApi = {
  plans: async () => (await api.get<{ plans: WorkoutPlan[] }>('/workout-plans')).data.plans,
  plan: async (id: string) => (await api.get<{ plan: WorkoutPlan }>(`/workout-plans/${id}`)).data.plan,
  createPlan: async (payload: Partial<WorkoutPlan>) => (await api.post<{ plan: WorkoutPlan }>('/workout-plans', payload)).data.plan,
  duplicatePlan: async (id: string) => (await api.post<{ plan: WorkoutPlan }>(`/workout-plans/${id}/duplicate`)).data.plan,
  deletePlan: async (id: string) => api.delete(`/workout-plans/${id}`),
  createDay: async (planId: string, payload: { name: string; order?: number; notes?: string }) => (await api.post(`/workout-plans/${planId}/days`, payload)).data.day,
  addExercise: async (dayId: string, payload: unknown) => (await api.post(`/workout-plans/days/${dayId}/exercises`, payload)).data.workoutExercise,

  exercises: async (params?: Record<string, string>) => (await api.get<{ exercises: Exercise[] }>('/exercises', { params })).data.exercises,
  templates: async (params?: Record<string, string>) => (await api.get<{ templates: WorkoutTemplate[] }>('/templates', { params })).data.templates,
  useTemplate: async (id: string) => (await api.post<{ plan: WorkoutPlan }>(`/templates/${id}/use`)).data.plan,

  startSession: async (payload: unknown) => (await api.post<{ session: WorkoutSession }>('/workout-sessions/start', payload)).data.session,
  finishSession: async (id: string, payload: unknown) => (await api.post<{ session: WorkoutSession }>(`/workout-sessions/${id}/finish`, payload)).data.session,
  history: async () => (await api.get<{ sessions: WorkoutSession[] }>('/workout-history/history/list')).data.sessions,

  weight: async () => (await api.get<{ entries: WeightEntry[] }>('/weight')).data.entries,
  addWeight: async (payload: { weightKg: number; date: string; notes?: string }) => (await api.post<{ entry: WeightEntry }>('/weight', payload)).data.entry,

  measurements: async () => (await api.get<{ entries: MeasurementEntry[] }>('/measurements')).data.entries,
  addMeasurement: async (payload: Partial<MeasurementEntry>) => (await api.post<{ entry: MeasurementEntry }>('/measurements', payload)).data.entry,

  records: async () => (await api.get<{ records: PersonalRecord[] }>('/personal-records')).data.records,
  exportCode: async (id: string) => (await api.get<{ code: string; payload: unknown }>(`/export/workout/${id}/code`)).data,
  exportJson: async (id: string) => (await api.get(`/export/workout/${id}/json`)).data,
  importCode: async (code: string, renameTo?: string) => (await api.post<{ plan: WorkoutPlan }>('/import/workout-code', { code, renameTo })).data.plan,
  importJson: async (payload: unknown, renameTo?: string) => (await api.post<{ plan: WorkoutPlan }>('/import/workout-json', { payload, renameTo })).data.plan,

  groups: async () => (await api.get('/groups')).data.groups,
  createGroup: async (payload: { name: string; description?: string }) => (await api.post('/groups', payload)).data.group
};
