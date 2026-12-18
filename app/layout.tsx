import type React from "react"
import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { site } from "@/lib/site"
import "./globals.css"

const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
})
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

const description =
  "Vinh Pham is a computer science student at Georgia Tech building machine learning systems for brain signals, education and production software."

// On Vercel the production domain is provided at build time; locally it falls back to localhost.
const base = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: site.name,
  description,
  alternates: { canonical: "/" },
  openGraph: { title: site.name, description, type: "website", siteName: site.name },
  twitter: { card: "summary_large_image", title: site.name, description },
}

export const viewport: Viewport = {
  themeColor: "#05070d", // design-check-ignore: metadata cannot use CSS variables
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint so the hero never flashes its text before it is meant to appear. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(min-width: 768px)').matches)document.documentElement.dataset.hero='pinned'",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: site.name,
              jobTitle: "Computer science student",
              affiliation: { "@type": "CollegeOrUniversity", name: "Georgia Institute of Technology" },
              sameAs: [site.links.linkedin, site.links.github],
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
