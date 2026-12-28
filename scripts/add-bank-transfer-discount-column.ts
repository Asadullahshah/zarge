/**
 * Adds the column that records how much an order saved by bank transfer.
 *
 * Run it on a database before deploying the code that uses it: without the
 * column, cash on delivery and bank transfer orders cannot be saved. Existing
 * orders are kept and get 0. Running it twice does no harm.
 *
 * Run: npm run add-bank-transfer-discount-column
 */
import dotenv from "dotenv"
import { neon } from "@neondatabase/serverless"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

async function addBankTransferDiscountColumn() {
  const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error("DATABASE_URL or DATABASE_URL_UNPOOLED must be set in .env.local")
    process.exit(1)
  }

  try {
    const sql = neon(databaseUrl)
    await sql`
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS bank_transfer_discount DECIMAL(10, 2) NOT NULL DEFAULT 0
    `
    console.log("The orders table has its bank_transfer_discount column.")
  } catch (error) {
    console.error("Could not add the bank_transfer_discount column:", error)
    process.exit(1)
  }
}

addBankTransferDiscountColumn()
