import { z } from "zod";

export const exportConfigSchema = z.object({
  includeProjectMetrics: z.boolean().default(true),
  includeStudentMetrics: z.boolean().default(true),
  includeInstructorPerformance: z.boolean().default(true),
});

export type ExportConfigFormInput = z.input<typeof exportConfigSchema>;
export type ExportConfigFormData = z.output<typeof exportConfigSchema>;
