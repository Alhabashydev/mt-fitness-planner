export type Goal = 'MUSCLE_GAIN' | 'FAT_LOSS' | 'STRENGTH' | 'GENERAL_FITNESS' | 'MAINTENANCE';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
  privacy?: Record<string, unknown>;
  settings?: Record<string, unknown>;
};

export type Exercise = {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  equipment: string[];
  difficulty: Difficulty;
  description: string;
  instructions: string[];
  commonMistakes: string[];
  safetyTips: string[];
  beginnerTips: string[];
  defaultSets: number;
  defaultReps: string;
  defaultRestSec: number;
  videoUrl?: string;
  thumbnail?: string;
  isFavorite?: boolean;
};

export type WorkoutExercise = {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  order: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number;
  targetRestSec: number;
  notes?: string;
};

export type WorkoutDay = {
  id: string;
  name: string;
  order: number;
  notes?: string;
  exercises: WorkoutExercise[];
};

export type WorkoutPlan = {
  id: string;
  name: string;
  goal: Goal;
  difficulty: Difficulty;
  description?: string;
  source: string;
  isTemplateShared?: boolean;
  publicNotes?: string;
  days: WorkoutDay[];
  updatedAt: string;
};

export type WorkoutTemplate = {
  id: string;
  name: string;
  goal: Goal;
  difficulty: Difficulty;
  daysPerWeek: number;
  estimatedDuration: string;
  equipmentNeeded: string[];
  description: string;
  days: Array<{
    id: string;
    name: string;
    order: number;
    exercises: Array<{
      id: string;
      exercise: Exercise;
      targetSets: number;
      targetReps: string;
      targetRestSec: number;
    }>;
  }>;
};

export type WeightEntry = {
  id: string;
  weightKg: number;
  date: string;
  notes?: string;
};

export type MeasurementEntry = {
  id: string;
  date: string;
  chestCm?: number;
  waistCm?: number;
  armsCm?: number;
  shouldersCm?: number;
  thighsCm?: number;
  hipsCm?: number;
  neckCm?: number;
  bodyFatPercent?: number;
  notes?: string;
};

export type SessionSet = {
  setNumber: number;
  reps: number;
  weightKg: number;
  restSec: number;
  completed: boolean;
};

export type WorkoutSession = {
  id: string;
  status: string;
  startedAt: string;
  finishedAt?: string;
  durationMin?: number;
  difficultyRating?: number;
  notes?: string;
  totalVolume: number;
  plan?: WorkoutPlan;
  exercises: Array<{
    id: string;
    exercise: Exercise;
    exerciseId: string;
    order: number;
    notes?: string;
    sets: SessionSet[];
  }>;
};

export type PersonalRecord = {
  id: string;
  type: string;
  value: number;
  unit: string;
  achievedAt: string;
  exercise?: Exercise;
};
