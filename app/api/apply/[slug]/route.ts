import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const form = await req.formData()

  const fullName = String(form.get("fullName") || "").trim()
  const email = String(form.get("email") || "").trim()
  const phone = String(form.get("phone") || "").trim()
  const portfolioUrl = String(form.get("portfolioUrl") || "").trim()
  const coverLetter = String(form.get("coverLetter") || "").trim()

  if (!fullName || !email) {
    return NextResponse.json({ error: "Missing fullName/email" }, { status: 400 })
  }

  const job = await prisma.job.findUnique({
    where: { applySlug: slug },
    select: { id: true, registrationDeadline: true },
  })

  if (!job) return NextResponse.json({ error: "Invalid apply link" }, { status: 404 })

  if (new Date(job.registrationDeadline) < new Date()) {
    return NextResponse.json({ error: "Deadline passed" }, { status: 400 })
  }

  await prisma.jobApplication.create({
    data: {
      jobId: job.id,
      fullName,
      email,
      phone: phone || null,
      portfolioUrl: portfolioUrl || null,
      coverLetter: coverLetter || null,
    },
  })

  // redirect to a success page (or return JSON)
  return NextResponse.redirect(new URL("/apply/success", req.url))
}
