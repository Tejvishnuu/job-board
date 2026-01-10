import { auth } from "@/lib/auth"
import AdminDashboardClient from "./AdminDashboardClient"
import AdminLoginClient from "./AdminLoginClient"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    return <AdminLoginClient />
  }

  return <AdminDashboardClient email={session.user?.email ?? ""} />
}
