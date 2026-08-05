import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials) {
        if (credentials?.email === 'admin@oudendakaru.com' && 
            credentials?.password === 'admin123') {
          return {
            id: '1',
            email: 'admin@oudendakaru.com',
            name: 'Administrateur',
            role: 'admin',  // ✅ Ajouter role dans l'utilisateur
          }
        }
        return null
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role || 'admin'  // ✅ Utiliser user.role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    }
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET || 'mon-secret-tres-securise',
})

export { handler as GET, handler as POST }