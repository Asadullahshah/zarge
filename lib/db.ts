import { neon, Pool } from '@neondatabase/serverless'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set')
}

// Use Neon serverless for edge runtime (App Router server components).
// `fetchOptions: { cache: "no-store" }` stops Next.js's Data Cache from
// caching the driver's underlying HTTP calls (it does this by default,
// which silently served stale query results regardless of route `dynamic`
// config).
const sql = neon(process.env.DATABASE_URL, {
  fetchOptions: { cache: "no-store" },
})

/**
 * The same database, for reads whose results are allowed to be remembered.
 *
 * `sql` above is marked no-store, which does two things: it keeps Next.js's
 * Data Cache away from the driver's HTTP calls, and it marks any route that
 * touches it as dynamic. The second part is fatal to a stored page — Next
 * refuses to prerender a route that performs a no-store read, so every page
 * built on `sql` must be rebuilt per request no matter what it asks for.
 *
 * This client drops that flag so its reads can happen while a page is being
 * built ahead of time. It caches for a single second, which is short enough to
 * be meaningless on its own: freshness is not this client's job. Every call
 * must sit inside an `unstable_cache` wrapper that owns the real lifetime and
 * carries the tags the admin panel throws away. Used outside one, it is simply
 * an uncached read with extra steps.
 *
 * Reach for `sql` for anything live: the admin panel, the cart, the checkout,
 * order lookups, API routes.
 */
const sqlCacheable = neon(process.env.DATABASE_URL, {
  fetchOptions: { next: { revalidate: 1 } },
})

// Use Pool for Node.js runtime (API routes, server actions)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

// Direct connection for migrations (unpooled)
const sqlDirect = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)

export { sql, sqlCacheable, pool, sqlDirect }

// Helper function to execute queries (for API routes using Pool)
export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  const result = await pool.query(text, params)
  return result.rows as T[]
}

// Helper function for transactions (using Pool)
export async function transaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

