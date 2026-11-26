/**
 * THE RITCHMAN — Frontend security helpers
 * Real isolation is enforced by Supabase RLS. These checks are defense-in-depth only.
 */

export function assertClientEnv(): { ok: boolean; missing: string[] } {
  const missing: string[] = []
  if (!import.meta.env.VITE_SUPABASE_URL) missing.push('VITE_SUPABASE_URL')
  if (!import.meta.env.VITE_SUPABASE_ANON_KEY) missing.push('VITE_SUPABASE_ANON_KEY')
  return { ok: missing.length === 0, missing }
}

/** Never ship service role keys in the client bundle */
export function detectLeakedSecrets(): string[] {
  const leaked: string[] = []
  const env = import.meta.env as Record<string, string | undefined>
  for (const key of Object.keys(env)) {
    if (/SERVICE_ROLE|SECRET|PRIVATE_KEY/i.test(key) && env[key]) {
      leaked.push(key)
    }
  }
  return leaked
}

export function sanitizeSearchQuery(q: string, maxLen = 120): string {
  return q.replace(/[<>]/g, '').slice(0, maxLen).trim()
}
