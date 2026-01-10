import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import * as XLSX from "xlsx"

export async function GET() {
  const session = await auth()
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })
  }

  const apps = await prisma.jobApplication.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      job: { select: { jobRole: true, jobIdNumber: true } },
    },
  })

  const rows = apps.map((a) => ({
    jobRole: a.job.jobRole,
    jobIdNumber: a.job.jobIdNumber,
    applicantName: a.fullName,
    applicantEmail: a.email,
    applicantPhone: a.phone ?? "",
    portfolioUrl: a.portfolioUrl ?? "",
    coverLetter: a.coverLetter ?? "",
    appliedAt: a.createdAt.toISOString(),
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Applications")

  // SheetJS: type:"buffer" -> Node Buffer (often fails TS BodyInit typing in Next route handlers)
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer

  // Convert Buffer -> Uint8Array so `new Response()` accepts it cleanly
  const body = new Uint8Array(buffer)

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Disposition": `attachment; filename="applications.xlsx"`,
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  })
}
