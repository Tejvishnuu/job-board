import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function POST() {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const now = new Date()

  const result = await prisma.job.deleteMany({
    where: { registrationDeadline: { lt: now } },
  })

  // refresh UI pages that show jobs
  revalidatePath("/")
  revalidatePath("/admin/dashboard")

  return NextResponse.json({ success: true, deleted: result.count })
}
