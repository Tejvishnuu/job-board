import { prisma } from "@/lib/prisma"

// Always fetch fresh data on refresh
export const dynamic = "force-dynamic"

function formatDate(value: any) {
  if (!value) return "—"
  try {
    const d = new Date(value)
    if (isNaN(d.getTime())) return String(value)
    return d.toLocaleDateString()
  } catch {
    return String(value)
  }
}

function daysAgoLabel(value: any) {
  if (!value) return "Recently"
  try {
    const d = new Date(value)
    if (isNaN(d.getTime())) return "Recently"
    const diff = Math.max(
      0,
      Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24))
    )
    return diff === 0 ? "Today" : `${diff} days ago`
  } catch {
    return "Recently"
  }
}

// Split by comma OR new lines, trim, remove empties
function toBulletLines(value: any): string[] {
  if (!value) return []
  return String(value)
    .split(/[,|\r\n|\r|\n]+/) // split on comma and line breaks [web:460][web:533]
    .map((s) => s.trim())
    .filter(Boolean)
}

export default async function HomePage() {
  const now = new Date()

  const jobs = await prisma.job.findMany({
    where: {
      registrationDeadline: { gte: now },
    },
    orderBy: { jobDatePost: "desc" },
  })

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-10">
          <h2 className="text-3xl font-bold text-gray-900">Recommended jobs</h2>
          <span className="bg-white border border-gray-200 px-3 py-1 rounded-full text-sm font-bold text-gray-900 shadow-sm">
            {jobs.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {jobs.map((job: any) => {
            const postedLabel = daysAgoLabel(job.jobDatePost)
            const logoLetter = job.jobRole
              ? String(job.jobRole).charAt(0).toUpperCase()
              : "J"

            const tags: string[] = []
            if (job.jobType) tags.push(job.jobType)
            if (job.jobLocation?.toLowerCase?.().includes("remote")) tags.push("Remote")
            if (job.qualification?.toLowerCase?.().includes("flex")) tags.push("Flexible")

            const qualificationLines = toBulletLines(job.qualification)
            const preferredLines = toBulletLines(job.preferredQualification)

            return (
              <div
                key={job.id}
                className="w-full bg-white rounded-3xl border border-gray-100 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 p-7 flex flex-col"
              >
                {/* Top Row */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {logoLetter}
                    </div>
                    <span className="text-xs font-semibold text-gray-500 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                      {postedLabel}
                    </span>
                  </div>

                  <button className="text-xs font-semibold px-4 py-1.5 rounded-full border border-gray-200 text-gray-500 hover:text-black hover:border-black transition">
                    Save
                  </button>
                </div>

                {/* Title + meta */}
                <div className="mb-4">
                  <div className="text-sm text-gray-500 font-medium mb-1">
                    {(job.companyName as string) ?? "—"}
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 leading-tight">
                    {job.jobRole ?? "—"}
                  </h3>

                  <p className="text-sm text-gray-400 mt-1">{job.jobLocation ?? "—"}</p>
                </div>

                {/* Description */}
                <div className="mb-5">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {job.jobDescription ?? "—"}
                  </p>
                </div>

                {/* Details */}
                <div className="mb-6 text-sm text-gray-700 space-y-3">
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <div>
                      <span className="font-semibold text-gray-900">Job ID:</span>{" "}
                      {job.jobIdNumber ?? "—"}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">Posted:</span>{" "}
                      {formatDate(job.jobDatePost)}
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">Deadline:</span>{" "}
                      {formatDate(job.registrationDeadline)}
                    </div>
                  </div>

                  {/* Qualification bullets */}
                  <div>
                    <span className="font-semibold text-gray-900">Qualification:</span>
                    {qualificationLines.length === 0 ? (
                      <span className="ml-2">—</span>
                    ) : (
                      <ul className="mt-2 list-disc pl-5 space-y-1">
                        {qualificationLines.map((line, idx) => (
                          <li key={`${job.id}-q-${idx}`} className="text-gray-700">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Preferred qualification bullets */}
                  <div>
                    <span className="font-semibold text-gray-900">
                      Preferred qualification:
                    </span>
                    {preferredLines.length === 0 ? (
                      <span className="ml-2">—</span>
                    ) : (
                      <ul className="mt-2 list-disc pl-5 space-y-1">
                        {preferredLines.map((line, idx) => (
                          <li key={`${job.id}-pq-${idx}`} className="text-gray-700">
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {tags.slice(0, 3).map((t, i) => (
                      <span
                        key={`${job.id}-tag-${i}`}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-50 text-gray-600 border border-gray-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom Row (Apply link text removed) */}
                <div className="border-t border-gray-100 pt-6 flex items-center justify-end">
                  <a
                    href={job.applyLink ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-gray-800 transition shadow-md active:scale-95 whitespace-nowrap"
                  >
                    Apply now
                  </a>
                </div>
              </div>
            )
          })}
        </div>

        {jobs.length === 0 && (
          <div className="mt-10 text-center text-gray-500">No active jobs right now.</div>
        )}
      </main>
    </div>
  )
}
