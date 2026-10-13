import dotenv from "dotenv"
import path from "path"
import fs from "fs/promises"
import crypto from "crypto"
import { list } from "@vercel/blob"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const RESCUE_DIR = path.join(process.cwd(), "rescued-images")
const CACHE_DIR = path.join(process.cwd(), ".next", "cache", "images")
const CACHE_VERSION = 3

// Next.js default deviceSizes + imageSizes, ordered by the priority the user asked for,
// with the remaining default sizes appended as extra fallbacks.
const WIDTHS = [3840, 1920, 1200, 1080, 828, 640, 384, 256, 2048, 750, 128, 96, 64, 48, 32, 16]
const QUALITIES = [75]
const MIME_TYPES = ["image/webp", "image/avif", ""]

function getHash(items: (string | number)[]): string {
  const hash = crypto.createHash("sha256")
  for (const item of items) {
    hash.update(typeof item === "number" ? String(item) : item)
  }
  return hash.digest("base64").replace(/\//g, "-")
}

async function findCachedFile(href: string): Promise<{ width: number; quality: number; mimeType: string; filePath: string } | null> {
  for (const width of WIDTHS) {
    for (const quality of QUALITIES) {
      for (const mimeType of MIME_TYPES) {
        const key = getHash([CACHE_VERSION, href, width, quality, mimeType])
        const dir = path.join(CACHE_DIR, key)
        try {
          const files = await fs.readdir(dir)
          if (files.length > 0) {
            return { width, quality, mimeType, filePath: path.join(dir, files[0]) }
          }
        } catch {
          // not in cache, try next combination
        }
      }
    }
  }
  return null
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set in .env.local")
  }

  let cursor: string | undefined = undefined
  const blobs: { pathname: string; url: string }[] = []

  do {
    const result = await list({ cursor, token: process.env.BLOB_READ_WRITE_TOKEN })
    for (const b of result.blobs) {
      blobs.push({ pathname: b.pathname, url: b.url })
    }
    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)

  const rescued: { pathname: string; width: number; savedTo: string }[] = []
  const failed: string[] = []

  for (const blob of blobs) {
    const href = new URL(blob.url).toString()
    const match = await findCachedFile(href)

    if (!match) {
      failed.push(blob.pathname)
      console.error(`Failed: ${blob.pathname}`)
      continue
    }

    const cachedExt = path.extname(match.filePath) // includes leading dot, matches cached content type
    const parsed = path.parse(blob.pathname)
    const destPath = path.join(RESCUE_DIR, parsed.dir, parsed.name + cachedExt)

    await fs.mkdir(path.dirname(destPath), { recursive: true })
    await fs.copyFile(match.filePath, destPath)

    rescued.push({ pathname: blob.pathname, width: match.width, savedTo: path.relative(process.cwd(), destPath) })
    console.log(`Rescued: ${blob.pathname} -> w=${match.width}`)
  }

  console.log(`\nTotal blobs: ${blobs.length}`)
  console.log(`Rescued: ${rescued.length}`)
  for (const r of rescued) {
    console.log(`  - ${r.pathname}: width=${r.width} -> ${r.savedTo}`)
  }
  console.log(`Failed: ${failed.length}`)
  for (const p of failed) {
    console.log(`  - ${p}`)
  }
}

main().catch((err) => {
  console.error("Rescue failed:", err.message)
  process.exitCode = 1
})
