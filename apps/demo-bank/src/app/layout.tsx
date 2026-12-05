import type { Metadata } from "next"
import { headers } from "next/headers"
import { Inter } from "next/font/google"
import { Analytics } from "@/components/analytics"
import { AppShell } from "@/components/shell/app-shell"
import { VendoLayer } from "@/components/vendo/VendoLayer"
import { VendoRoot } from "@/components/vendo/VendoRoot"
import { resolveMapleSession } from "@/vendo/auth"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "Maple — Banking that keeps up.",
  description: "A modern bank account that actually understands your money.",
}

/** Opaque session subject for analytics; never email or name. */
async function sessionSubject(): Promise<string | undefined> {
  const cookie = (await headers()).get("cookie")
  if (!cookie) return undefined
  const user = await resolveMapleSession(new Request("http://maple.internal/", { headers: { cookie } })).catch(() => null)
  return user?.subject
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const userId = await sessionSubject()
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <Analytics userId={userId} />
        <VendoRoot>
          <AppShell>{children}</AppShell>
          <VendoLayer />
        </VendoRoot>
      </body>
    </html>
  )
}
