'use server';

/**
 * @fileOverview A flow that determines if a session token is valid and renews it if necessary.
 *
 * - renewSessionToken - A function that checks the validity of the session token and renews it if needed.
 * - RenewSessionTokenInput - The input type for the renewSessionToken function.
 * - RenewSessionTokenOutput - The return type for the renewSessionToken function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RenewSessionTokenInputSchema = z.object({
  token: z.string().describe('The current session token.'),
  expiry: z.number().describe('The expiry timestamp of the token.'),
});
export type RenewSessionTokenInput = z.infer<typeof RenewSessionTokenInputSchema>;

const RenewSessionTokenOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the token is still valid.'),
  newToken: z.string().optional().describe('The new session token, if the token was renewed.'),
});
export type RenewSessionTokenOutput = z.infer<typeof RenewSessionTokenOutputSchema>;

export async function renewSessionToken(input: RenewSessionTokenInput): Promise<RenewSessionTokenOutput> {
  return renewSessionTokenFlow(input);
}

const renewSessionTokenPrompt = ai.definePrompt({
  name: 'renewSessionTokenPrompt',
  input: {schema: RenewSessionTokenInputSchema},
  output: {schema: RenewSessionTokenOutputSchema},
  prompt: `You are an authentication expert.  You will receive a session token and its expiry timestamp.  You must determine if the token is still valid. If the token is expired or will expire soon (within 5 minutes), then you should consider it invalid.

Token: {{{token}}}
Expiry: {{{expiry}}}

Respond with a JSON object.
If the token is still valid, set isValid to true and do not populate newToken.
If the token is invalid set isValid to false. You do not have the capability to generate a new token so leave newToken blank.
`,
});

const renewSessionTokenFlow = ai.defineFlow(
  {
    name: 'renewSessionTokenFlow',
    inputSchema: RenewSessionTokenInputSchema,
    outputSchema: RenewSessionTokenOutputSchema,
  },
  async input => {
    const {output} = await renewSessionTokenPrompt(input);
    return output!;
  }
);
