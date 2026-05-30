'use server';
/**
 * @fileOverview A GenAI tool that breaks down a complex goal into logical sub-tasks.
 *
 * - smartTaskBreakdown - A function that handles the task breakdown process.
 * - SmartTaskBreakdownInput - The input type for the smartTaskBreakdown function.
 * - SmartTaskBreakdownOutput - The return type for the smartTaskBreakdown function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartTaskBreakdownInputSchema = z.object({
  goal: z.string().describe('A complex goal to be broken down into sub-tasks.'),
});
export type SmartTaskBreakdownInput = z.infer<typeof SmartTaskBreakdownInputSchema>;

const SmartTaskBreakdownOutputSchema = z.object({
  subTasks: z.array(z.string()).describe('A list of logical sub-tasks to achieve the goal.'),
});
export type SmartTaskBreakdownOutput = z.infer<typeof SmartTaskBreakdownOutputSchema>;

export async function smartTaskBreakdown(
  input: SmartTaskBreakdownInput
): Promise<SmartTaskBreakdownOutput> {
  return smartTaskBreakdownFlow(input);
}

const smartTaskBreakdownPrompt = ai.definePrompt({
  name: 'smartTaskBreakdownPrompt',
  input: {schema: SmartTaskBreakdownInputSchema},
  output: {schema: SmartTaskBreakdownOutputSchema},
  prompt: `You are an expert project manager and assistant whose sole purpose is to break down a complex goal into a list of actionable, logical sub-tasks.

Given the following goal, provide a comprehensive list of sub-tasks that would lead to its successful completion.
Each sub-task should be clear and concise.

Goal: {{{goal}}}`,
});

const smartTaskBreakdownFlow = ai.defineFlow(
  {
    name: 'smartTaskBreakdownFlow',
    inputSchema: SmartTaskBreakdownInputSchema,
    outputSchema: SmartTaskBreakdownOutputSchema,
  },
  async input => {
    const {output} = await smartTaskBreakdownPrompt(input);
    return output!;
  }
);
