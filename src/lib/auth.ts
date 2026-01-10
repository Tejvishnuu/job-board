import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"

// Simple schema validation for login
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        try {
          if (!credentials?.email || !credentials?.password) return null

          const email = credentials.email as string
          const password = credentials.password as string

          const parsed = loginSchema.safeParse({ email, password })
          if (!parsed.success) return null

          const user = await prisma.admin.findUnique({
            where: { email },
          })
          if (!user) return null

          const passwordsMatch = await bcrypt.compare(password, user.password)
          if (!passwordsMatch) return null

          // Returned object becomes `user` in callbacks
          return {
            id: user.id,
            email: user.email,
            name: user.name || user.email,
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      },
    }),
  ],

  // ✅ Removed custom sign-in page:
  // pages: { signIn: "/admin/login" }, [web:376]

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id
        token.email = (user as any).email
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        // Extend session user with token values
        ;(session.user as any).id = token.id as string
        session.user.email = token.email as string
      }
      return session
    },
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
})
