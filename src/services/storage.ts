import { get, set, del, keys } from 'idb-keyval'

export const storage = {
  async get<T>(key: string): Promise<T | undefined> {
    return get<T>(key)
  },

  async set<T>(key: string, value: T): Promise<void> {
    return set(key, value)
  },

  async delete(key: string): Promise<void> {
    return del(key)
  },

  async keys(): Promise<string[]> {
    const allKeys = await keys()
    return allKeys.filter((k): k is string => typeof k === 'string')
  },
}

// API key is managed server-side via ANTHROPIC_API_KEY environment variable.
// These functions are kept as stubs so existing component imports don't break.
export function getApiKey(): string {
  return 'server-managed'
}

export function setApiKey(_key: string): void {}

export function clearApiKey(): void {}
