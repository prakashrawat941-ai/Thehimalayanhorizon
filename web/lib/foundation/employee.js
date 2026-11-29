import { z } from 'zod';

export const demoEmployeeSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least two characters').max(80),
  office: z.enum(['Surmoli', 'Almora'], { error: 'Choose a village office' }),
});
