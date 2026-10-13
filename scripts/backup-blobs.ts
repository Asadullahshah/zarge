import dotenv from "dotenv"
import path from "path"
import fs from "fs/promises"
import { list } from "@vercel/blob"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const BACKUP_DIR = path.join(process.cwd(), "blob-backup")

async function downloadBlob(url: string, destPath: string) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to download (HTTP ${res.status} ${res.statusText}): ${destPath}`)
  }
  const buffer = Buffer.from(await res.arrayBuffer())
  await fs.mkdir(path.dirname(destPath), { recursive: true })
  await fs.writeFile(destPath, buffer)
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set in .env.local")
  }

  let cursor: string | undefined = undefined
  let found = 0
  let downloaded = 0
  const failures: { pathname: string; error: string }[] = []

  do {
    const result = await list({ cursor, token: process.env.BLOB_READ_WRITE_TOKEN })

    for (const blob of result.blobs) {
      found++
      const destPath = path.join(BACKUP_DIR, blob.pathname)
      try {
        await downloadBlob(blob.url, destPath)
        downloaded++
        console.log(`Downloaded: ${blob.pathname}`)
      } catch (err: any) {
        failures.push({ pathname: blob.pathname, error: err.message })
        console.error(`Failed: ${blob.pathname} - ${err.message}`)
      }
    }

    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)

  console.log(`\nFound ${found} blob(s). Downloaded ${downloaded} successfully.`)
  if (failures.length > 0) {
    console.log(`${failures.length} file(s) failed:`)
    for (const f of failures) {
      console.log(`  - ${f.pathname}: ${f.error}`)
    }
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error("Backup failed:", err.message)
  process.exitCode = 1
})
