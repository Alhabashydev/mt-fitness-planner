import bcrypt from 'bcryptjs';
import { PrismaClient, type Difficulty, type Goal } from '@prisma/client';

const prisma = new PrismaClient();

const video = 'https://www.youtube.com/embed/dQw4w9WgXcQ';

const common = {
  instructions: ['Set your position before the first rep.', 'Move with control through the full safe range.', 'Keep breathing and stop if sharp pain appears.'],
  commonMistakes: ['Rushing reps', 'Losing core tension', 'Using weight that breaks form'],
  safetyTips: ['Warm up first', 'Use a spotter when needed', 'Keep joints stacked and controlled'],
  beginnerTips: ['Start light', 'Film your form from the side', 'Add weight only after clean reps']
};

const exerciseSeed = [
  ['Bench Press', 'Chest', ['Chest', 'Triceps', 'Shoulders'], ['Barbell'], 'INTERMEDIATE', 'Classic horizontal press for chest strength and size.', 4, '5-8', 120],
  ['Incline Dumbbell Press', 'Chest', ['Upper Chest', 'Shoulders', 'Triceps'], ['Dumbbells'], 'BEGINNER', 'Incline press that targets upper chest with natural arm path.', 3, '8-12', 90],
  ['Push Up', 'Chest', ['Chest', 'Triceps', 'Core'], ['Bodyweight'], 'BEGINNER', 'Bodyweight pressing staple for chest and core control.', 3, 'AMRAP', 60],
  ['Cable Fly', 'Chest', ['Chest'], ['Cable'], 'BEGINNER', 'Chest isolation with constant cable tension.', 3, '12-15', 60],
  ['Pull Up', 'Back', ['Lats', 'Biceps', 'Upper Back'], ['Bodyweight'], 'INTERMEDIATE', 'Vertical pull for back width and grip strength.', 4, 'AMRAP', 120],
  ['Lat Pulldown', 'Back', ['Lats', 'Biceps'], ['Machine', 'Cable'], 'BEGINNER', 'Controlled vertical pulling alternative to pull-ups.', 3, '8-12', 90],
  ['Barbell Row', 'Back', ['Upper Back', 'Lats', 'Biceps'], ['Barbell'], 'INTERMEDIATE', 'Heavy row for back thickness and posterior chain stability.', 4, '6-10', 120],
  ['Seated Cable Row', 'Back', ['Upper Back', 'Lats'], ['Cable'], 'BEGINNER', 'Stable row pattern for back control and contraction.', 3, '10-12', 90],
  ['Overhead Press', 'Shoulders', ['Shoulders', 'Triceps', 'Core'], ['Barbell'], 'INTERMEDIATE', 'Vertical press for shoulder strength and stability.', 4, '5-8', 120],
  ['Dumbbell Lateral Raise', 'Shoulders', ['Side Delts'], ['Dumbbells'], 'BEGINNER', 'Isolation movement for shoulder width.', 4, '12-20', 60],
  ['Face Pull', 'Shoulders', ['Rear Delts', 'Upper Back'], ['Cable', 'Resistance Band'], 'BEGINNER', 'Rear delt and shoulder health movement.', 3, '12-20', 60],
  ['Rear Delt Fly', 'Shoulders', ['Rear Delts', 'Upper Back'], ['Dumbbells', 'Machine'], 'BEGINNER', 'Rear shoulder isolation for posture and balance.', 3, '12-15', 60],
  ['Barbell Curl', 'Biceps', ['Biceps'], ['Barbell'], 'BEGINNER', 'Basic biceps strength and size builder.', 3, '8-12', 60],
  ['Hammer Curl', 'Biceps', ['Biceps', 'Forearms'], ['Dumbbells'], 'BEGINNER', 'Neutral grip curl for arms and forearms.', 3, '10-12', 60],
  ['Cable Curl', 'Biceps', ['Biceps'], ['Cable'], 'BEGINNER', 'Constant tension biceps isolation.', 3, '12-15', 60],
  ['Triceps Pushdown', 'Triceps', ['Triceps'], ['Cable'], 'BEGINNER', 'Simple triceps isolation with cable control.', 3, '10-15', 60],
  ['Skull Crusher', 'Triceps', ['Triceps'], ['Barbell', 'Dumbbells'], 'INTERMEDIATE', 'Lying triceps extension for long-head emphasis.', 3, '8-12', 75],
  ['Overhead Triceps Extension', 'Triceps', ['Triceps'], ['Dumbbells', 'Cable'], 'BEGINNER', 'Overhead triceps movement with stretch emphasis.', 3, '10-15', 60],
  ['Back Squat', 'Legs', ['Quads', 'Glutes', 'Core'], ['Barbell'], 'INTERMEDIATE', 'Primary lower-body strength movement.', 4, '5-8', 150],
  ['Leg Press', 'Legs', ['Quads', 'Glutes'], ['Machine'], 'BEGINNER', 'Stable machine leg press for volume.', 4, '10-15', 120],
  ['Romanian Deadlift', 'Legs', ['Hamstrings', 'Glutes', 'Back'], ['Barbell', 'Dumbbells'], 'INTERMEDIATE', 'Hip hinge movement for hamstrings and glutes.', 3, '8-10', 120],
  ['Walking Lunge', 'Legs', ['Quads', 'Glutes', 'Core'], ['Bodyweight', 'Dumbbells'], 'BEGINNER', 'Unilateral leg movement for stability and conditioning.', 3, '10/leg', 90],
  ['Leg Curl', 'Legs', ['Hamstrings'], ['Machine'], 'BEGINNER', 'Hamstring isolation machine movement.', 3, '10-15', 75],
  ['Calf Raise', 'Legs', ['Calves'], ['Machine', 'Dumbbells'], 'BEGINNER', 'Calf isolation for lower-leg strength.', 4, '12-20', 60],
  ['Hip Thrust', 'Glutes', ['Glutes', 'Hamstrings'], ['Barbell', 'Machine'], 'BEGINNER', 'Glute-dominant hip extension movement.', 4, '8-12', 90],
  ['Glute Bridge', 'Glutes', ['Glutes', 'Core'], ['Bodyweight'], 'BEGINNER', 'Beginner glute activation and strength pattern.', 3, '12-20', 60],
  ['Plank', 'Core', ['Core'], ['Bodyweight'], 'BEGINNER', 'Core bracing hold for trunk stability.', 3, '30-60 sec', 60],
  ['Hanging Leg Raise', 'Core', ['Abs', 'Hip Flexors'], ['Bodyweight'], 'INTERMEDIATE', 'Advanced core flexion movement.', 3, '8-12', 75],
  ['Cable Crunch', 'Core', ['Abs'], ['Cable'], 'BEGINNER', 'Weighted ab flexion using cable resistance.', 3, '10-15', 60],
  ['Treadmill Run', 'Cardio', ['Cardio', 'Legs'], ['Machine'], 'BEGINNER', 'Running conditioning using a treadmill.', 1, '15-30 min', 60],
  ['Kettlebell Swing', 'Full Body', ['Glutes', 'Hamstrings', 'Core'], ['Kettlebell'], 'INTERMEDIATE', 'Explosive hip hinge conditioning movement.', 4, '12-20', 60],
  ['Burpee', 'Full Body', ['Full Body', 'Cardio'], ['Bodyweight'], 'INTERMEDIATE', 'High-effort conditioning movement.', 4, '8-15', 60],
  ['Goblet Squat', 'Legs', ['Quads', 'Glutes', 'Core'], ['Dumbbells', 'Kettlebell'], 'BEGINNER', 'Beginner-friendly loaded squat variation.', 3, '10-12', 90],
  ['Dumbbell Row', 'Back', ['Lats', 'Upper Back'], ['Dumbbells'], 'BEGINNER', 'Single-arm row for back control and symmetry.', 3, '8-12/side', 90],
  ['Machine Chest Press', 'Chest', ['Chest', 'Triceps'], ['Machine'], 'BEGINNER', 'Stable machine press for safe chest volume.', 3, '8-12', 90],
  ['Shoulder Press Machine', 'Shoulders', ['Shoulders', 'Triceps'], ['Machine'], 'BEGINNER', 'Machine shoulder press with stable path.', 3, '8-12', 90]
] as const;

type TemplateDef = {
  name: string;
  goal: Goal;
  difficulty: Difficulty;
  daysPerWeek: number;
  estimatedDuration: string;
  equipmentNeeded: string[];
  description: string;
  days: Array<{ name: string; exercises: Array<[string, number, string, number]> }>;
};

const templateSeed: TemplateDef[] = [
  {
    name: 'Push Pull Legs', goal: 'MUSCLE_GAIN', difficulty: 'INTERMEDIATE', daysPerWeek: 6, estimatedDuration: '60-75 min', equipmentNeeded: ['Barbell', 'Dumbbells', 'Cable', 'Machine'], description: 'Balanced hypertrophy split for serious muscle gain.',
    days: [
      { name: 'Push', exercises: [['Bench Press', 4, '6-8', 120], ['Incline Dumbbell Press', 3, '8-12', 90], ['Overhead Press', 3, '6-10', 120], ['Dumbbell Lateral Raise', 4, '12-20', 60], ['Triceps Pushdown', 3, '10-15', 60]] },
      { name: 'Pull', exercises: [['Pull Up', 4, 'AMRAP', 120], ['Barbell Row', 4, '6-10', 120], ['Seated Cable Row', 3, '10-12', 90], ['Face Pull', 3, '12-20', 60], ['Barbell Curl', 3, '8-12', 60]] },
      { name: 'Legs', exercises: [['Back Squat', 4, '5-8', 150], ['Romanian Deadlift', 3, '8-10', 120], ['Leg Press', 3, '10-15', 120], ['Leg Curl', 3, '10-15', 75], ['Calf Raise', 4, '12-20', 60]] }
    ]
  },
  {
    name: 'Upper Lower', goal: 'MUSCLE_GAIN', difficulty: 'INTERMEDIATE', daysPerWeek: 4, estimatedDuration: '55-70 min', equipmentNeeded: ['Barbell', 'Dumbbells', 'Machine'], description: 'Efficient four-day split for strength and size.',
    days: [
      { name: 'Upper', exercises: [['Bench Press', 4, '5-8', 120], ['Lat Pulldown', 4, '8-12', 90], ['Overhead Press', 3, '6-10', 120], ['Seated Cable Row', 3, '10-12', 90], ['Hammer Curl', 3, '10-12', 60]] },
      { name: 'Lower', exercises: [['Back Squat', 4, '5-8', 150], ['Romanian Deadlift', 3, '8-10', 120], ['Walking Lunge', 3, '10/leg', 90], ['Calf Raise', 4, '12-20', 60]] }
    ]
  },
  {
    name: 'Full Body Beginner', goal: 'GENERAL_FITNESS', difficulty: 'BEGINNER', daysPerWeek: 3, estimatedDuration: '40-55 min', equipmentNeeded: ['Bodyweight', 'Dumbbells', 'Machine'], description: 'Simple beginner plan that trains the whole body.',
    days: [{ name: 'Full Body', exercises: [['Goblet Squat', 3, '10-12', 90], ['Machine Chest Press', 3, '8-12', 90], ['Lat Pulldown', 3, '8-12', 90], ['Dumbbell Row', 3, '8-12/side', 90], ['Plank', 3, '30-45 sec', 60]] }]
  },
  {
    name: 'Strength 5x5', goal: 'STRENGTH', difficulty: 'INTERMEDIATE', daysPerWeek: 3, estimatedDuration: '60 min', equipmentNeeded: ['Barbell'], description: 'Simple strength plan built around heavy compound lifts.',
    days: [{ name: 'Day A', exercises: [['Back Squat', 5, '5', 180], ['Bench Press', 5, '5', 180], ['Barbell Row', 5, '5', 150]] }, { name: 'Day B', exercises: [['Back Squat', 5, '5', 180], ['Overhead Press', 5, '5', 150], ['Romanian Deadlift', 3, '5', 180]] }]
  },
  {
    name: 'Bro Split', goal: 'MUSCLE_GAIN', difficulty: 'INTERMEDIATE', daysPerWeek: 5, estimatedDuration: '50-70 min', equipmentNeeded: ['Barbell', 'Dumbbells', 'Cable', 'Machine'], description: 'Classic body-part split for focused volume.',
    days: [{ name: 'Chest', exercises: [['Bench Press', 4, '6-8', 120], ['Incline Dumbbell Press', 4, '8-12', 90], ['Cable Fly', 4, '12-15', 60]] }, { name: 'Back', exercises: [['Pull Up', 4, 'AMRAP', 120], ['Barbell Row', 4, '6-10', 120], ['Seated Cable Row', 4, '10-12', 90]] }, { name: 'Arms', exercises: [['Barbell Curl', 4, '8-12', 60], ['Triceps Pushdown', 4, '10-15', 60], ['Hammer Curl', 3, '10-12', 60], ['Skull Crusher', 3, '8-12', 75]] }]
  },
  {
    name: 'Fat Loss Circuit', goal: 'FAT_LOSS', difficulty: 'BEGINNER', daysPerWeek: 4, estimatedDuration: '30-45 min', equipmentNeeded: ['Bodyweight', 'Kettlebell', 'Machine'], description: 'Fast conditioning plan with simple circuits.',
    days: [{ name: 'Circuit', exercises: [['Treadmill Run', 1, '15 min', 60], ['Kettlebell Swing', 4, '15', 60], ['Push Up', 4, 'AMRAP', 60], ['Burpee', 4, '10', 60], ['Plank', 3, '45 sec', 60]] }]
  },
  {
    name: 'Dumbbell Only', goal: 'MUSCLE_GAIN', difficulty: 'BEGINNER', daysPerWeek: 4, estimatedDuration: '45-60 min', equipmentNeeded: ['Dumbbells'], description: 'Gym or home plan using only dumbbells.',
    days: [{ name: 'Dumbbell Full Body', exercises: [['Goblet Squat', 4, '10-12', 90], ['Incline Dumbbell Press', 4, '8-12', 90], ['Dumbbell Row', 4, '8-12/side', 90], ['Dumbbell Lateral Raise', 3, '12-20', 60], ['Hammer Curl', 3, '10-12', 60]] }]
  },
  {
    name: 'Home Workout', goal: 'GENERAL_FITNESS', difficulty: 'BEGINNER', daysPerWeek: 3, estimatedDuration: '30-45 min', equipmentNeeded: ['Bodyweight', 'Resistance Band'], description: 'Simple plan for training at home.',
    days: [{ name: 'Home Full Body', exercises: [['Push Up', 4, 'AMRAP', 60], ['Glute Bridge', 4, '12-20', 60], ['Plank', 3, '45 sec', 60], ['Face Pull', 3, '15-20', 60], ['Burpee', 3, '8-12', 60]] }]
  },
  {
    name: 'No Equipment', goal: 'GENERAL_FITNESS', difficulty: 'BEGINNER', daysPerWeek: 3, estimatedDuration: '25-40 min', equipmentNeeded: ['Bodyweight'], description: 'No-equipment bodyweight training.',
    days: [{ name: 'Bodyweight', exercises: [['Push Up', 4, 'AMRAP', 60], ['Walking Lunge', 4, '12/leg', 60], ['Glute Bridge', 4, '15-20', 60], ['Plank', 3, '60 sec', 60], ['Burpee', 3, '10', 60]] }]
  },
  {
    name: 'Arms Focus', goal: 'MUSCLE_GAIN', difficulty: 'BEGINNER', daysPerWeek: 3, estimatedDuration: '35-50 min', equipmentNeeded: ['Dumbbells', 'Cable', 'Barbell'], description: 'Extra arm volume while keeping basics.',
    days: [{ name: 'Arms', exercises: [['Barbell Curl', 4, '8-12', 60], ['Triceps Pushdown', 4, '10-15', 60], ['Hammer Curl', 3, '10-12', 60], ['Overhead Triceps Extension', 3, '10-15', 60], ['Cable Curl', 3, '12-15', 60]] }]
  },
  {
    name: 'Legs Focus', goal: 'MUSCLE_GAIN', difficulty: 'INTERMEDIATE', daysPerWeek: 3, estimatedDuration: '50-70 min', equipmentNeeded: ['Barbell', 'Machine', 'Dumbbells'], description: 'Leg-dominant plan for lower-body growth.',
    days: [{ name: 'Legs Heavy', exercises: [['Back Squat', 4, '5-8', 150], ['Romanian Deadlift', 4, '8-10', 120], ['Leg Press', 4, '10-15', 120], ['Leg Curl', 3, '10-15', 75], ['Calf Raise', 5, '12-20', 60]] }]
  },
  {
    name: 'Athletic Conditioning', goal: 'GENERAL_FITNESS', difficulty: 'ADVANCED', daysPerWeek: 4, estimatedDuration: '40-60 min', equipmentNeeded: ['Kettlebell', 'Bodyweight', 'Machine'], description: 'Conditioning-focused work for athletic output.',
    days: [{ name: 'Conditioning', exercises: [['Treadmill Run', 1, '20 min', 60], ['Kettlebell Swing', 5, '15', 60], ['Burpee', 5, '10', 60], ['Walking Lunge', 4, '12/leg', 75], ['Plank', 4, '60 sec', 60]] }]
  }
];

async function main() {
  console.log('Seeding MT Fitness Planner...');

  const exerciseMap = new Map<string, string>();
  for (const [name, category, muscleGroups, equipment, difficulty, description, defaultSets, defaultReps, defaultRestSec] of exerciseSeed) {
    const exercise = await prisma.exercise.upsert({
      where: { name },
      update: {
        category,
        muscleGroups: [...muscleGroups],
        equipment: [...equipment],
        difficulty,
        description,
        ...common,
        defaultSets,
        defaultReps,
        defaultRestSec,
        videoUrl: video,
        thumbnail: `https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg`,
        relatedExerciseIds: []
      },
      create: {
        name,
        category,
        muscleGroups: [...muscleGroups],
        equipment: [...equipment],
        difficulty,
        description,
        ...common,
        defaultSets,
        defaultReps,
        defaultRestSec,
        videoUrl: video,
        thumbnail: `https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg`,
        relatedExerciseIds: []
      }
    });
    exerciseMap.set(name, exercise.id);
  }

  for (const template of templateSeed) {
    await prisma.workoutTemplate.deleteMany({ where: { name: template.name } });
    await prisma.workoutTemplate.create({
      data: {
        name: template.name,
        goal: template.goal,
        difficulty: template.difficulty,
        daysPerWeek: template.daysPerWeek,
        estimatedDuration: template.estimatedDuration,
        equipmentNeeded: template.equipmentNeeded,
        description: template.description,
        days: {
          create: template.days.map((day, dayIndex) => ({
            name: day.name,
            order: dayIndex,
            exercises: {
              create: day.exercises.map(([exerciseName, sets, reps, rest], index) => ({
                exerciseId: exerciseMap.get(exerciseName)!,
                order: index,
                targetSets: sets,
                targetReps: reps,
                targetRestSec: rest
              }))
            }
          }))
        }
      }
    });
  }

  const passwordHash = await bcrypt.hash('Demo123!', 12);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@mtfit.local' },
    update: { passwordHash },
    create: {
      name: 'Hamad Demo',
      email: 'demo@mtfit.local',
      passwordHash,
      privacyJson: { shareBodyWeight: false, shareWorkoutHistory: false, sharePersonalRecords: true, shareNotes: false, shareProgressPhotos: false },
      settingsJson: { units: 'metric', defaultRestSec: 90, restTimerSound: true, vibration: true }
    }
  });

  await prisma.weightEntry.deleteMany({ where: { userId: demo.id } });
  await prisma.measurementEntry.deleteMany({ where: { userId: demo.id } });
  await prisma.workoutSession.deleteMany({ where: { userId: demo.id } });
  await prisma.workoutPlan.deleteMany({ where: { userId: demo.id } });
  await prisma.personalRecord.deleteMany({ where: { userId: demo.id } });

  const benchId = exerciseMap.get('Bench Press')!;
  const pulldownId = exerciseMap.get('Lat Pulldown')!;
  const squatId = exerciseMap.get('Back Squat')!;
  const rowId = exerciseMap.get('Seated Cable Row')!;

  const plan = await prisma.workoutPlan.create({
    data: {
      userId: demo.id,
      name: 'Demo Lean Strength Plan',
      goal: 'STRENGTH',
      difficulty: 'INTERMEDIATE',
      description: 'Demo plan ready for testing builder and gym mode.',
      days: {
        create: [
          { name: 'Upper Strength', order: 0, exercises: { create: [
            { exerciseId: benchId, order: 0, targetSets: 4, targetReps: '5', targetRestSec: 150 },
            { exerciseId: pulldownId, order: 1, targetSets: 4, targetReps: '8-10', targetRestSec: 90 },
            { exerciseId: rowId, order: 2, targetSets: 3, targetReps: '10-12', targetRestSec: 90 }
          ] } },
          { name: 'Lower Strength', order: 1, exercises: { create: [
            { exerciseId: squatId, order: 0, targetSets: 4, targetReps: '5', targetRestSec: 180 },
            { exerciseId: exerciseMap.get('Romanian Deadlift')!, order: 1, targetSets: 3, targetReps: '8', targetRestSec: 120 },
            { exerciseId: exerciseMap.get('Calf Raise')!, order: 2, targetSets: 4, targetReps: '15', targetRestSec: 60 }
          ] } }
        ]
      }
    },
    include: { days: { include: { exercises: true } } }
  });

  const now = new Date();
  const weights = [82.4, 82.0, 81.8, 81.3, 81.1, 80.8];
  for (let i = 0; i < weights.length; i++) {
    await prisma.weightEntry.create({ data: { userId: demo.id, weightKg: weights[i], date: new Date(now.getTime() - (weights.length - i) * 86400000), notes: i === weights.length - 1 ? 'Feeling lighter and stronger.' : undefined } });
  }

  await prisma.measurementEntry.create({ data: { userId: demo.id, date: new Date(now.getTime() - 14 * 86400000), chestCm: 102, waistCm: 88, armsCm: 36, shouldersCm: 118, thighsCm: 58, hipsCm: 98, neckCm: 39, bodyFatPercent: 18 } });
  await prisma.measurementEntry.create({ data: { userId: demo.id, date: now, chestCm: 103, waistCm: 86, armsCm: 36.5, shouldersCm: 119, thighsCm: 58.5, hipsCm: 97, neckCm: 39, bodyFatPercent: 17.4 } });

  const session = await prisma.workoutSession.create({
    data: {
      userId: demo.id,
      planId: plan.id,
      dayId: plan.days[0].id,
      status: 'FINISHED',
      startedAt: new Date(now.getTime() - 2 * 86400000),
      finishedAt: new Date(now.getTime() - 2 * 86400000 + 58 * 60000),
      durationMin: 58,
      difficultyRating: 7,
      notes: 'Good session. Bench moved clean.',
      totalVolume: 4520,
      exercises: { create: [
        { exerciseId: benchId, order: 0, sets: { create: [{ setNumber: 1, reps: 5, weightKg: 60, restSec: 150, completed: true }, { setNumber: 2, reps: 5, weightKg: 60, restSec: 150, completed: true }, { setNumber: 3, reps: 5, weightKg: 62.5, restSec: 150, completed: true }] } },
        { exerciseId: pulldownId, order: 1, sets: { create: [{ setNumber: 1, reps: 10, weightKg: 55, restSec: 90, completed: true }, { setNumber: 2, reps: 10, weightKg: 55, restSec: 90, completed: true }, { setNumber: 3, reps: 8, weightKg: 60, restSec: 90, completed: true }] } }
      ] }
    }
  });

  await prisma.personalRecord.createMany({ data: [
    { userId: demo.id, exerciseId: benchId, type: 'MAX_WEIGHT', value: 62.5, unit: 'kg', sourceSessionId: session.id },
    { userId: demo.id, exerciseId: squatId, type: 'MAX_WEIGHT', value: 90, unit: 'kg' },
    { userId: demo.id, exerciseId: exerciseMap.get('Plank')!, type: 'LONGEST_HOLD', value: 90, unit: 'sec' },
    { userId: demo.id, type: 'HIGHEST_WORKOUT_VOLUME', value: 4520, unit: 'kg' }
  ] });

  const group = await prisma.group.create({ data: { name: 'MT Gym Crew', description: 'Demo friends group for challenges.', ownerId: demo.id, members: { create: { userId: demo.id, role: 'OWNER' } } } });
  await prisma.groupChallenge.create({ data: { groupId: group.id, name: '4 workouts this week', description: 'Complete four tracked sessions this week.', metric: 'workouts_completed', startsAt: new Date(now.getTime() - 86400000), endsAt: new Date(now.getTime() + 6 * 86400000) } });

  console.log('Seed complete. Demo login: demo@mtfit.local / Demo123!');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
