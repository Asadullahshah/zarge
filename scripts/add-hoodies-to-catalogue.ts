/**
 * Puts the hoodies in the catalogue, so they are managed in the admin panel
 * like the shirts:
 *
 *   Meena   (embroidered)  Kor, Khushaal     Rs 10,000
 *   Khayst  (plain)        Burgundy, Black   Rs 9,000
 *
 * The two collections sit at the top level beside Still Becoming and Unspoken
 * Resilience.
 *
 * Every hoodie is added as a DRAFT with no stock. The database is the live
 * shop's, so publishing here would put them on sale the same minute with a
 * made-up number of each. Enter the real count of every size in the admin
 * panel and set the status to Published when they should go on sale.
 *
 * Usage:
 *   npx tsx scripts/add-hoodies-to-catalogue.ts            # dry run, changes nothing
 *   npx tsx scripts/add-hoodies-to-catalogue.ts --apply    # make the changes
 *
 * Safe to run twice: a collection or hoodie that already exists is left exactly
 * as it is, including anything edited in the admin panel since.
 */

import dotenv from "dotenv"
import { neon } from "@neondatabase/serverless"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const SHOULD_APPLY_CHANGES = process.argv.includes("--apply")

/** The size names the admin form and the cart use. */
const SIZES = ["Small", "Medium", "Large"]

/** What the colour tags look like in the admin form. Customers are never asked for a colour. */
const COLOR_SWATCHES: Record<string, string> = {
  Maroon: "#4A1520",
  Burgundy: "#4A1520",
  Black: "#000000",
}

type CollectionToAdd = {
  slug: string
  name: string
  image: string
  story: string
}

type HoodieToAdd = {
  collectionSlug: string
  /** Also the last part of its address, /tops/hoodies/<slug>. */
  slug: string
  name: string
  sku: string
  price: number
  color: string
  seoTitle: string
  tagline: string
  nameStory: string
  /** In gallery order. The first is the primary photograph, shown on cards and in the cart. */
  photos: { url: string; alt: string }[]
}

const COLLECTIONS: CollectionToAdd[] = [
  {
    slug: "meena",
    name: "Meena",
    image: "/img/hoodies/khushaal-embroidery-close-up.jpg",
    story:
      "Some things never really leave us. The warmth of home, the innocence of childhood, the people who shaped us, and the memories we carry long after those moments have passed. Meena (love) is a celebration of everything our hearts hold on to, even as life takes us further away. Because in the end, we are all made of the things we have loved.",
  },
  {
    slug: "khayst",
    name: "Khayst",
    image: "/img/hoodies/maroon-script-close-up.jpg",
    story:
      "In a world that never stops asking us to be more, perhaps there's beauty in simply being. In quiet moments, effortless comfort, and the things that don't ask for attention to be remembered. Khayst (beauty) is a reminder that not all beauty needs to be seen to be felt, and not everything meaningful needs to be loud.",
  },
]

const HOODIES: HoodieToAdd[] = [
  {
    collectionSlug: "meena",
    slug: "kor",
    name: "Kor",
    sku: "MN-01-KOR",
    price: 10000,
    color: "Maroon",
    seoTitle: "Kor Embroidered Hoodie",
    tagline: "A kilim panel down the hood, and the script in gold",
    nameStory:
      "A Kor (home) is more than four walls. It's cold winter nights spent around familiar carpets, the comfort of a mother's call, the laughter that filled every corner, and the little moments we never knew we'd miss. Inspired by traditional Afghan carpet patterns, this piece is a tribute to the homes we grew up in, the memories woven into us, and a warmth no distance can take away.",
    photos: [
      {
        url: "/img/hoodies/kor-front-worn.jpg",
        alt: "A man leaning against a carved wooden door in the maroon Kor hoodie, the Zargé script embroidered across the chest",
      },
      {
        url: "/img/hoodies/kor-hood-up.jpg",
        alt: "The maroon Kor hoodie worn with the hood up, showing the kilim panel down the hood and the Zargé script on the chest",
      },
      {
        url: "/img/hoodies/kor-profile.jpg",
        alt: "The maroon Kor hoodie worn and seen at an angle, the Zargé script on the chest",
      },
      {
        url: "/img/hoodies/kor-front-leaning.jpg",
        alt: "The maroon Kor hoodie worn with both hands in the front pockets",
      },
      {
        url: "/img/hoodies/kor-side.jpg",
        alt: "The maroon Kor hoodie from the side, with the side pocket and a kilim diamond near the hem",
      },
      {
        url: "/img/hoodies/kor-back.jpg",
        alt: "The maroon Kor hoodie from behind, the kilim panel down the hood and a kilim diamond at each side of the hem",
      },
      {
        url: "/img/hoodies/kor-hood-kilim-close-up.jpg",
        alt: "Close-up of the kilim panel embroidered in cream and black down the back of the Kor hood",
      },
      {
        url: "/img/hoodies/kor-back-arms-out.jpg",
        alt: "The maroon Kor hoodie from behind with the arms held out, showing the oversized cut",
      },
      {
        url: "/img/hoodies/kor-back-hem.jpg",
        alt: "The lower back of the maroon Kor hoodie, with a kilim diamond at each side above the ribbed hem",
      },
      {
        url: "/img/hoodies/kor-hem-motif-right.jpg",
        alt: "Close-up of the kilim diamond embroidered above the right side of the Kor hem",
      },
      {
        url: "/img/hoodies/kor-hem-motif-left.jpg",
        alt: "Close-up of the kilim diamond embroidered above the left side of the Kor hem",
      },
    ],
  },
  {
    collectionSlug: "meena",
    slug: "khushaal",
    name: "Khushaal",
    sku: "MN-02-KHU",
    price: 10000,
    color: "Black",
    seoTitle: "Khushaal Embroidered Hoodie",
    tagline: "The Kite Runner, stitched across the chest",
    nameStory:
      "Once, happiness was a kite dancing in the sky, a rooftop full of laughter, and a day that never seemed long enough. Somewhere along the way, we grew up, traded kites for ambitions, and forgot the little things that made us feel alive. Khushaal (joyful) is a reminder that no matter how far we go, a part of us will always belong to those carefree days.",
    photos: [
      {
        url: "/img/hoodies/khushaal-front-worn.jpg",
        alt: "A man wearing the black Khushaal hoodie, the Kite Runner scene embroidered across the chest and the Zargé script on the sleeve",
      },
      {
        url: "/img/hoodies/khushaal-embroidery-close-up.jpg",
        alt: "Close-up of the Khushaal embroidery: a boy flying a red kite in front of snow-capped mountains, with the Zargé script on the sleeve",
      },
      {
        url: "/img/hoodies/khushaal-embroidery-worn.jpg",
        alt: "The black Khushaal hoodie worn, framed on the boy, the kite and the mountains embroidered across the chest",
      },
      {
        url: "/img/hoodies/khushaal-side.jpg",
        alt: "The black Khushaal hoodie from the side, showing the dropped shoulder, the side pocket and the embroidered chest",
      },
      {
        url: "/img/hoodies/khushaal-back.jpg",
        alt: "The black Khushaal hoodie from behind, plain across the back",
      },
      {
        url: "/img/hoodies/khushaal-hood-back.jpg",
        alt: "Close-up of the hood of the black Khushaal hoodie from behind",
      },
      {
        url: "/img/hoodies/khushaal-back-arms-out.jpg",
        alt: "The black Khushaal hoodie from behind with the arms held out, showing the oversized cut",
      },
      {
        url: "/img/hoodies/khushaal-back-looking-aside.jpg",
        alt: "The black Khushaal hoodie from behind with the arms held out, the wearer looking to one side",
      },
    ],
  },
  {
    collectionSlug: "khayst",
    slug: "burgundy",
    name: "Burgundy",
    sku: "KH-01-BUR",
    price: 9000,
    color: "Burgundy",
    seoTitle: "Burgundy Oversized Hoodie",
    tagline: "The script in its own colour, read close up",
    nameStory:
      "No scene on this one. The Zargé script is embroidered in the same maroon as the cloth, so it is raised rather than printed — you see it in the light before you read it.",
    photos: [
      {
        url: "/img/hoodies/maroon-tonal.jpg",
        alt: "The maroon hoodie laid flat, the Zargé script raised in the same maroon thread",
      },
      {
        url: "/img/hoodies/maroon-script-close-up.jpg",
        alt: "Close-up of the chest of the maroon oversized hoodie, the Zargé script embroidered in cream thread below the hood",
      },
      {
        url: "/img/hoodies/maroon-front-worn.jpg",
        alt: "A man wearing the maroon oversized hoodie in front of a carpet, the Zargé script embroidered on the chest in the same maroon thread",
      },
      {
        url: "/img/hoodies/maroon-side.jpg",
        alt: "The maroon oversized hoodie from the side, showing the dropped shoulder and the hood",
      },
      {
        url: "/img/hoodies/maroon-back.jpg",
        alt: "The maroon oversized hoodie from behind, plain across the back",
      },
      {
        url: "/img/hoodies/maroon-tonal-worn.jpg",
        alt: "A man wearing the maroon oversized hoodie, the Zargé script embroidered in the same maroon thread",
      },
    ],
  },
  {
    collectionSlug: "khayst",
    slug: "black",
    name: "Black",
    sku: "KH-02-BLK",
    price: 9000,
    color: "Black",
    seoTitle: "Black Oversized Hoodie",
    tagline: "The script in its own colour, read close up",
    nameStory:
      "The plainest piece in the drop. Black thread on black cloth, so the script shows only where the light catches it.",
    photos: [
      {
        url: "/img/hoodies/black-tonal.jpg",
        alt: "The black hoodie laid flat, the Zargé script raised in the same black thread",
      },
      {
        url: "/img/hoodies/black-front-worn.jpg",
        alt: "A man wearing the black oversized hoodie in front of a carpet, the Zargé script embroidered on the chest in the same black thread",
      },
      {
        url: "/img/hoodies/black-side.jpg",
        alt: "The black oversized hoodie from the side, showing the dropped shoulder and the hood",
      },
      {
        url: "/img/hoodies/black-back.jpg",
        alt: "The black oversized hoodie from behind, plain across the back",
      },
      {
        url: "/img/hoodies/black-tonal-worn.jpg",
        alt: "A man wearing the black oversized hoodie, the Zargé script embroidered in the same black thread",
      },
    ],
  },
]

async function run() {
  const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!databaseUrl) throw new Error("DATABASE_URL must be set in .env.local")
  const sql = neon(databaseUrl)

  console.log(`\n${SHOULD_APPLY_CHANGES ? "APPLYING" : "DRY RUN — nothing will change"}\n`)

  for (const collection of COLLECTIONS) {
    const [existing] = await sql`SELECT id FROM categories WHERE slug = ${collection.slug}`
    if (existing) {
      console.log(`  exists  collection ${collection.name}`)
      continue
    }

    if (SHOULD_APPLY_CHANGES) {
      await sql`
        INSERT INTO categories
          (name, slug, description, image, image_desktop, image_mobile, size_chart_image)
        VALUES (
          ${collection.name}, ${collection.slug}, ${collection.story},
          ${collection.image}, ${collection.image}, ${collection.image},
          '/img/hoodies/size-chart.webp'
        )
      `
    }
    console.log(`  add     collection ${collection.name}`)
  }

  for (const hoodie of HOODIES) {
    const [existing] = await sql`SELECT id FROM products WHERE slug = ${hoodie.slug}`
    if (existing) {
      console.log(`  exists  ${hoodie.name}`)
      continue
    }

    if (SHOULD_APPLY_CHANGES) await addHoodie(sql, hoodie)
    console.log(
      `  add     ${hoodie.name}: Rs ${hoodie.price}, ${hoodie.photos.length} photographs, draft, no stock`
    )
  }

  console.log(
    SHOULD_APPLY_CHANGES
      ? "\nDone. Enter the stock and publish them in the admin panel.\n"
      : "\nNothing changed. Re-run with --apply to make it real.\n"
  )
}

/** One transaction, so a hoodie is added with its sizes and photographs or not at all. */
async function addHoodie(sql: ReturnType<typeof neon>, hoodie: HoodieToAdd) {
  const productId = crypto.randomUUID()

  await sql.transaction([
    // clock_timestamp() keeps the order below, which is the order they are shown in.
    sql`
      INSERT INTO products (
        id, name, slug, sku, short_desc, description, type, gender, status,
        price, stock, seo_title, seo_desc, fabric_type, fabric_material,
        care_instructions, country_of_origin, available_sizes, available_colors,
        color_swatches, measurements, fit_label, created_at
      ) VALUES (
        ${productId}, ${hoodie.name}, ${hoodie.slug}, ${hoodie.sku},
        ${hoodie.tagline}, ${hoodie.nameStory},
        -- The type the admin form gives every product in these collections.
        'UNSTITCHED', 'UNISEX', 'DRAFT',
        ${hoodie.price}, 0, ${hoodie.seoTitle}, ${hoodie.tagline},
        'Fleece', '460 GSM',
        'Machine Wash Cold, Do Not Bleach, Tumble Dry Low Heat, Iron Cool Heat Reverse Side, Do Not Dry Clean',
        'Pakistan', ${SIZES}, ${[hoodie.color]},
        ${JSON.stringify({ [hoodie.color]: COLOR_SWATCHES[hoodie.color] })}::jsonb,
        '{}'::jsonb, 'Oversized Fit', clock_timestamp()
      )
    `,
    sql`
      INSERT INTO product_categories (product_id, category_id)
      SELECT ${productId}, id FROM categories WHERE slug = ${hoodie.collectionSlug}
    `,
    ...hoodie.photos.map(
      (photo, index) => sql`
        INSERT INTO product_images (product_id, url, alt, "order", is_primary, color)
        VALUES (${productId}, ${photo.url}, ${photo.alt}, ${index}, ${index === 0}, ${hoodie.color})
      `
    ),
    // Named and numbered the way the admin form does it, so saving the product
    // there updates these rows instead of adding a second set.
    ...SIZES.map(
      (size) => sql`
        INSERT INTO variants (product_id, sku, name, options, price, stock)
        VALUES (
          ${productId},
          ${`${hoodie.sku}-${size.toUpperCase()}-${hoodie.color.toUpperCase()}`},
          ${`${size} - ${hoodie.color}`},
          ${JSON.stringify({ size, color: hoodie.color })}::jsonb,
          ${hoodie.price},
          0
        )
      `
    ),
  ])
}

run().catch((error) => {
  console.error("Failed:", error.message)
  process.exit(1)
})
