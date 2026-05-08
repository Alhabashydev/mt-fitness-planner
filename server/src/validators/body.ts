import { z } from 'zod';

export const weightEntrySchema = z.object({
  weightKg: z.number().min(20).max(400),
  date: z.coerce.date(),
  notes: z.string().max(500).optional()
});

export const updateWeightEntrySchema = weightEntrySchema.partial();

export const measurementEntrySchema = z.object({
  date: z.coerce.date(),
  chestCm: z.number().min(0).max(300).optional(),
  waistCm: z.number().min(0).max(300).optional(),
  armsCm: z.number().min(0).max(150).optional(),
  shouldersCm: z.number().min(0).max(300).optional(),
  thighsCm: z.number().min(0).max(200).optional(),
  hipsCm: z.number().min(0).max(300).optional(),
  neckCm: z.number().min(0).max(100).optional(),
  bodyFatPercent: z.number().min(0).max(80).optional(),
  notes: z.string().max(500).optional()
});

export const updateMeasurementEntrySchema = measurementEntrySchema.partial();
