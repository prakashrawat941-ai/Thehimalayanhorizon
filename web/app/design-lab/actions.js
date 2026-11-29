'use server';

import { requireDesignLab } from '@/lib/foundation/design-lab';
import { demoEmployeeSchema } from '@/lib/foundation/employee';

export async function validateDemoEmployee(input) {
  await requireDesignLab();
  const result = demoEmployeeSchema.safeParse(input);
  return result.success ? { employee: result.data } : { error: 'Check the name and office.' };
}
