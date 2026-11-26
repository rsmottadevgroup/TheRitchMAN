/**
 * Optional external AI provider adapter.
 * Keys must NEVER live in the frontend. Call a Supabase Edge Function or backend
 * that holds OPENAI_API_KEY / equivalent.
 *
 * This module only defines the contract so the rest of the app keeps working
 * without paid services.
 */

export interface ExternalAiRequest {
  prompt: string
  contextSummary: string
}

export interface ExternalAiResponse {
  text: string
  provider: string
}

/**
 * Placeholder — returns null so the local RITCHMAN INTELLIGENCE engine is used.
 * Wire to: supabase.functions.invoke('ritchman-ai', { body })
 */
export async function callExternalAi(
  _req: ExternalAiRequest
): Promise<ExternalAiResponse | null> {
  // Example (disabled):
  // const { data, error } = await supabase.functions.invoke('ritchman-ai', { body: _req })
  // if (error) return null
  // return { text: data.text, provider: 'openai' }
  return null
}
