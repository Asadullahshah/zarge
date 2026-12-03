import { requireAuth } from "@/lib/auth-helpers"
import { getOurStory } from "@/lib/store/our-story"
import { OurStoryForm } from "@/components/admin/our-story-form"

export const dynamic = "force-dynamic"

export default async function OurStoryPage() {
  await requireAuth()

  const content = await getOurStory()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold">Our Story</h1>
        <p className="text-[#BDBDBD] mt-1">
          One story, two places: the whole text is the Our Story page, and the home page
          shows an opening taken from it.
        </p>
      </div>

      <div className="max-w-4xl">
        <OurStoryForm initialContent={content} />
      </div>
    </div>
  )
}
