import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import * as XLSX from "xlsx"
import { revalidatePath } from "next/cache"

function parseExcelDate(value: any): Date | null {
  if (!value) return null

  if (value instanceof Date && !isNaN(value.getTime())) return value

  if (typeof value === "string") {
    const d = new Date(value)
    if (!isNaN(d.getTime())) return d
  }

  if (typeof value === "number") {
    const parts = XLSX.SSF.parse_date_code(value)
    if (parts?.y && parts?.m && parts?.d) return new Date(parts.y, parts.m - 1, parts.d)
  }

  try {
    const d = new Date(value)
    if (!isNaN(d.getTime())) return d
  } catch {}

  return null
}

// URL-safe random slug (letters+numbers)
function randomSlug(length = 22) {
  const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz"
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  let out = ""
  for (let i = 0; i < bytes.length; i++) out += alphabet[bytes[i] % alphabet.length]
  return out
}

export async function POST(req: NextRequest) {
  try {
    // 1) Auth
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // 2) File
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 3) Excel -> JSON
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" }) as any[]

    const now = new Date()

    // Base URL for absolute links (optional)
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "")

    let created = 0
    let updated = 0
    let skipped = 0
    let skippedExpired = 0

    for (const row of rows) {
      const jobRole = String(row.jobRole || "").trim()
      const jobIdNumber = String(row.jobIdNumber || "").trim()

      if (!jobRole || !jobIdNumber) {
        skipped++
        continue
      }

      const jobDatePost = parseExcelDate(row.jobDatePost) ?? new Date()
      const registrationDeadline = parseExcelDate(row.registrationDeadline)

      if (!registrationDeadline) {
        skipped++
        continue
      }

      // Still skip expired jobs from Excel (but do NOT delete existing DB jobs)
      if (registrationDeadline < now) {
        skippedExpired++
        continue
      }

      // Keep existing slug so old apply links don't break
      const existing = await prisma.job.findUnique({
        where: { jobIdNumber },
        select: { id: true, applySlug: true },
      })

      const applySlug = existing?.applySlug ?? randomSlug(22)
      const applyLink = baseUrl ? `${baseUrl}/apply/${applySlug}` : `/apply/${applySlug}`

      const data = {
        jobRole,
        jobDescription: String(row.jobDescription || ""),
        jobDatePost,
        registrationDeadline,
        jobLocation: String(row.jobLocation || "Remote"),
        qualification: String(row.qualification || ""),
        preferredQualification: row.preferredQualification
          ? String(row.preferredQualification)
          : null,

        applySlug,
        applyLink,
      }

      await prisma.job.upsert({
        where: { jobIdNumber },
        create: { jobIdNumber, ...data },
        update: data,
      })

      if (existing) updated++
      else created++
    }

    revalidatePath("/")

    return NextResponse.json({
      success: true,
      count: created + updated,
      created,
      updated,
      skipped,
      skippedExpired,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
