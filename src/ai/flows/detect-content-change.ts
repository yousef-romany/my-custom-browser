'use server';

/**
 * @fileOverview This file defines a Genkit flow to detect content changes in a URL and trigger a refresh.
 *
 * It includes:
 * - `detectContentChange`: Function to initiate the content change detection flow.
 * - `DetectContentChangeInput`: Input type for the flow, specifying the URL to monitor.
 * - `DetectContentChangeOutput`: Output type, indicating whether a content change was detected.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectContentChangeInputSchema = z.object({
  url: z.string().url().describe('The URL to monitor for content changes.'),
  previousContent: z.string().optional().describe('The previous content of the URL, used to detect changes.'),
});
export type DetectContentChangeInput = z.infer<typeof DetectContentChangeInputSchema>;

const DetectContentChangeOutputSchema = z.object({
  contentChanged: z.boolean().describe('Indicates whether the content of the URL has changed.'),
  newContent: z.string().describe('The new content of the URL.'),
});
export type DetectContentChangeOutput = z.infer<typeof DetectContentChangeOutputSchema>;

export async function detectContentChange(input: DetectContentChangeInput): Promise<DetectContentChangeOutput> {
  return detectContentChangeFlow(input);
}

const detectContentChangePrompt = ai.definePrompt({
  name: 'detectContentChangePrompt',
  input: {schema: DetectContentChangeInputSchema},
  output: {schema: DetectContentChangeOutputSchema},
  prompt: `You are a content change detection agent.
  Your task is to determine if the content of a given URL has changed compared to the previous content.

  URL: {{{url}}}
  Previous Content: {{{previousContent}}}

  Respond with whether the content has changed and provide the new content.`, 
});

const detectContentChangeFlow = ai.defineFlow(
  {
    name: 'detectContentChangeFlow',
    inputSchema: DetectContentChangeInputSchema,
    outputSchema: DetectContentChangeOutputSchema,
  },
  async input => {
    // Fetch the current content of the URL.
    let currentContent: string;
    try {
      const response = await fetch(input.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
      }
      currentContent = await response.text();
    } catch (error: any) {
      console.error("Failed to fetch URL content:", error);
      return {
        contentChanged: false,
        newContent: input.previousContent || '', // Return previous content if available, otherwise empty string
      };
    }

    const promptResult = await detectContentChangePrompt({
      ...input,
      previousContent: input.previousContent || '',
    });

    // Determine if the content has changed.
    const contentChanged = currentContent !== (input.previousContent || '');

    return {
      contentChanged: contentChanged,
      newContent: currentContent,
    };
  }
);
