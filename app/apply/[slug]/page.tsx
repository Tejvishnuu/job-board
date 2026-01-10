import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const job = await prisma.job.findUnique({
    where: { applySlug: slug },
    select: {
      jobRole: true,
      jobIdNumber: true,
      jobLocation: true,
      registrationDeadline: true,
      applySlug: true,
    },
  })

  if (!job) return <div className="p-8">Invalid apply link.</div>

  // Optional: block expired job applications
  const expired = new Date(job.registrationDeadline) < new Date()
  if (expired) return <div className="p-8">This job is no longer accepting applications.</div>

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow">
        <h1 className="text-2xl font-bold text-gray-900">Apply: {job.jobRole}</h1>
        <p className="text-sm text-gray-600 mt-1">
          Job ID: {job.jobIdNumber} • {job.jobLocation}
        </p>

        <form action={`/api/apply/${job.applySlug}`} method="post" className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full name</label>
            <input name="fullName" required className="mt-1 w-full border rounded-md px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input name="email" type="email" required className="mt-1 w-full border rounded-md px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone (optional)</label>
            <input name="phone" className="mt-1 w-full border rounded-md px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Portfolio URL (optional)</label>
            <input name="portfolioUrl" className="mt-1 w-full border rounded-md px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Cover letter (optional)</label>
            <textarea name="coverLetter" rows={5} className="mt-1 w-full border rounded-md px-3 py-2" />
          </div>

          <button className="w-full bg-black text-white font-semibold py-2 rounded-md">
            Submit application
          </button>
        </form>
      </div>
    </div>
  )
}
