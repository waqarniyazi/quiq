import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { LanguageProvider } from '@/lib/i18n/context'
import Script from 'next/script'
import { Geist } from 'next/font/google'
import './globals.css'
import './site.css'

// The domain and indexing are set per deployment: quiq.health indexes, preview and old domains do not.
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://quiq.health'
const INDEX = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'
const DESCRIPTION = 'QUIQ is developing at-home blood tests for India that you read by eye: one drop from a fingertip, a five-shade card, a result in minutes.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'QUIQ: at-home blood tests you read by eye',
    template: '%s | QUIQ',
  },
  description: DESCRIPTION,
  keywords: ['at-home blood test India', 'lateral flow test', 'self-test kit', 'vitamin D test at home', 'B12 test at home', 'thyroid TSH test', 'HbA1c test', 'ferritin test', 'QUIQ'],
  authors: [{ name: 'QUIQ', url: SITE }],
  creator: 'Santa Clara Wellness Private Limited',
  publisher: 'QUIQ',
  category: 'health',
  robots: {
    index: INDEX,
    follow: INDEX,
    googleBot: {
      index: INDEX,
      follow: INDEX,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE,
    siteName: 'QUIQ',
    title: 'QUIQ: at-home blood tests you read by eye',
    description: DESCRIPTION,
    images: [
      {
        url: '/quiq-logo.png',
        width: 1200,
        height: 630,
        alt: 'QUIQ – Self-Test Diagnostics',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QUIQ: at-home blood tests you read by eye',
    description: DESCRIPTION,
    images: ['/quiq-logo.png'],
  },
  alternates: {
    canonical: SITE,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#000000',
}

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'QUIQ',
  legalName: 'Santa Clara Wellness Private Limited',
  url: SITE,
  logo: `${SITE}/quiq-logo.png`,
  sameAs: [
    'https://www.linkedin.com/company/quiqhealth',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-22-6725-8000',
    contactType: 'customer service',
    availableLanguage: ['English', 'Hindi'],
    areaServed: 'IN',
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '6C3, Gundecha Enclave, Kherani Road, Saki Naka',
    addressLocality: 'Mumbai',
    addressRegion: 'Maharashtra',
    postalCode: '400072',
    addressCountry: 'IN',
  },
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'QUIQ',
  url: SITE,
  description: DESCRIPTION,
  publisher: {
    '@type': 'Organization',
    name: 'QUIQ',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${geist.variable}`} suppressHydrationWarning>
      <head>
        <Script
          id="organization-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Script
          id="website-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
