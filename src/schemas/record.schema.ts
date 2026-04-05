import { z } from 'zod';

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    type: z.enum(['INCOME', 'EXPENSE']),
    category: z.string().min(1),
    notes: z.string().optional().nullable(),
    date: z.string().datetime().or(z.date()).optional(), // handle string or Date
  }),
});

export const updateRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().min(1).optional(),
    notes: z.string().optional().nullable(),
    date: z.string().datetime().optional(),
  }),
});

export const getRecordsQuerySchema = z.object({
  query: z.object({
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
  }),
});

export const deleteRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});
