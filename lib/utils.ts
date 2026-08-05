import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"


const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials) {
        // Vérification simple pour le développement
        if (credentials?.email === 'admin@oudendakaru.com' && 
            credentials?.password === 'admin123') {
          return {
            id: '1',
            email: 'admin@oudendakaru.com',
            name: 'Administrateur',
            role: 'admin'
          }
        }
        return null
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string
        session.user.id = token.id as string
      }
      return session
    }
  },
  pages: {
    signIn: '/admin/login',
    error: '/admin/login', // Rediriger vers la page de login en cas d'erreur
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-key-change-me',
  debug: process.env.NODE_ENV === 'development', // Activer le debug en développement
})

export { handler as GET, handler as POST }
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}