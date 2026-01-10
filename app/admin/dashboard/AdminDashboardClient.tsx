"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

type Job = {
  id: string
  jobRole: string
  jobIdNumber: string
  jobLocation: string
  registrationDeadline: string
  applyLink: string
}

export default function AdminDashboardClient({ email }: { email: string }) {
  const router = useRouter()

  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState("")

  const [jobs, setJobs] = useState<Job[]>([])
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [cleaningExpired, setCleaningExpired] = useState(false)
  const [expiredCount, setExpiredCount] = useState<number | null>(null)
  const [loadingExpiredCount, setLoadingExpiredCount] = useState(false)

  const fetchJobs = async () => {
    setLoadingJobs(true)
    try {
      const res = await fetch("/api/admin/jobs", { method: "GET" })
      const data = await res.json()
      if (res.ok) setJobs(data.jobs)
      else setMessage(`❌ Error: ${data.error}`)
    } finally {
      setLoadingJobs(false)
    }
  }

  const fetchExpiredCount = async () => {
    setLoadingExpiredCount(true)
    try {
      const res = await fetch("/api/admin/jobs/expired-count", { method: "GET" })
      const data = await res.json()

      if (!res.ok) {
        // don't block UI if this fails
        setExpiredCount(null)
        return
      }

      setExpiredCount(typeof data.count === "number" ? data.count : 0)
    } finally {
      setLoadingExpiredCount(false)
    }
  }

  useEffect(() => {
    ;(async () => {
      await fetchJobs()
      await fetchExpiredCount()
    })()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0])
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setMessage("")

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData })
      const data = await res.json()

      if (res.ok) {
        setMessage(`✅ Success! ${data.count} jobs processed.`)
        await fetchJobs()
        await fetchExpiredCount()
        router.refresh()
      } else {
        setMessage(`❌ Error: ${data.error}`)
      }
    } catch {
      setMessage("❌ Upload failed.")
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this job?")) return

    setDeletingId(id)
    setMessage("")

    try {
      const res = await fetch(`/api/admin/jobs/${id}`, { method: "DELETE" })
      const data = await res.json()

      if (!res.ok) {
        setMessage(`❌ Error: ${data.error || "Delete failed"}`)
        return
      }

      setJobs((prev) => prev.filter((j) => j.id !== id))
      setMessage("✅ Job deleted.")
      await fetchExpiredCount()
      router.refresh()
    } finally {
      setDeletingId(null)
    }
  }

  const handleDeleteExpiredJobs = async () => {
    const countText =
      expiredCount === null ? "" : ` (${expiredCount} job(s) will be deleted)`
    if (!confirm(`Delete ALL expired jobs${countText}?`)) return

    setCleaningExpired(true)
    setMessage("")

    try {
      const res = await fetch("/api/admin/jobs/cleanup", { method: "POST" })
      const data = await res.json()

      if (!res.ok) {
        setMessage(`❌ Error: ${data.error || "Cleanup failed"}`)
        return
      }

      setMessage(`✅ Deleted ${data.deleted} expired job(s).`)
      await fetchJobs()
      await fetchExpiredCount()
      router.refresh()
    } catch {
      setMessage("❌ Cleanup failed.")
    } finally {
      setCleaningExpired(false)
    }
  }

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.refresh()
  }

  const expiredLabel =
    loadingExpiredCount
      ? "Delete Expired Jobs (...)"
      : expiredCount === null
        ? "Delete Expired Jobs"
        : `Delete Expired Jobs (${expiredCount})`

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-black text-white px-4 py-2 rounded-md font-medium hover:bg-gray-800 transition"
        >
          Logout
        </button>
      </div>

      <div className="text-sm text-gray-600">Signed in as: {email}</div>

      {/* Upload */}
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          Upload Job Postings
        </h2>

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">
            Select Excel File
          </label>
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className={`px-6 py-2 rounded-md text-white font-medium ${
            !file || uploading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {uploading ? "Uploading..." : "Upload Jobs"}
        </button>

        {message && (
          <div
            className={`mt-6 p-4 rounded ${
              message.includes("❌")
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message}
          </div>
        )}
      </div>

      {/* Jobs list + delete + export + cleanup */}
      <div className="bg-white p-8 rounded-lg shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">All Jobs</h2>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDeleteExpiredJobs}
              disabled={cleaningExpired || (expiredCount !== null && expiredCount === 0)}
              className={`px-4 py-2 rounded-md font-medium text-white transition ${
                cleaningExpired || (expiredCount !== null && expiredCount === 0)
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-red-700 hover:bg-red-800"
              }`}
              title={
                expiredCount !== null && expiredCount === 0
                  ? "No expired jobs to delete"
                  : undefined
              }
            >
              {cleaningExpired ? "Deleting..." : expiredLabel}
            </button>

            <a
              href="/api/admin/applications/export"
              className="bg-black text-white px-4 py-2 rounded-md font-medium hover:bg-gray-800 transition w-fit"
            >
              Export Applications (Excel)
            </a>
          </div>
        </div>

        {loadingJobs ? (
          <div className="text-gray-500">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="text-gray-500">No jobs found.</div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-gray-900 truncate">
                    {job.jobRole}{" "}
                    <span className="text-xs text-gray-500">
                      ({job.jobIdNumber})
                    </span>
                  </div>

                  <div className="text-sm text-gray-600">
                    {job.jobLocation} • Deadline:{" "}
                    {new Date(job.registrationDeadline).toLocaleDateString()}
                  </div>

                  <a
                    className="text-sm text-blue-600 break-all hover:underline"
                    href={job.applyLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {job.applyLink}
                  </a>
                </div>

                <button
                  onClick={() => handleDelete(job.id)}
                  disabled={deletingId === job.id}
                  className={`px-4 py-2 rounded-md text-white font-medium ${
                    deletingId === job.id
                      ? "bg-gray-400"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {deletingId === job.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
