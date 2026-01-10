import { auth } from "@/lib/auth"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  return (
    <div className="min-h-screen bg-gray-50">
      {session && (
        <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
          <span className="font-bold text-xl text-gray-800">Job Board Admin</span>
          <span className="text-sm text-gray-600">{session.user?.email || "User"}</span>
        </nav>
      )}
      <main className="p-6">{children}</main>
    </div>
  )
}
