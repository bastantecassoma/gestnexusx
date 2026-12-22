import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/providers/ThemeProvider"
import { ErrorCaptureProvider } from "@/components/providers/ErrorCaptureProvider"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL('https://www.retailsmarterp.com'),
  title: {
    default: 'RetailSmart ERP - Ponto de Venda e Gestão Empresarial com IA em Angola',
    template: '%s | RetailSmart ERP',
  },
  description: 'Sistema de ponto de venda e ERP em nuvem com IA para comércio, restaurantes, supermercados e oficinas em Angola. Moeda em Kwanza (Kz), NIF e IVA angolano. Utilizadores e transacções ilimitados.',
  keywords: ['ponto de venda', 'POS Angola', 'software ERP Angola', 'gestão de comércio', 'POS restaurante', 'POS supermercado', 'gestão de oficinas', 'controlo de estoque', 'NIF Angola', 'IVA Angola', 'Kwanza', 'facturação AGT'],
  authors: [{ name: 'RetailSmart ERP' }],
  creator: 'RetailSmart ERP',
  publisher: 'RetailSmart ERP',
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: 'website',
    locale: 'pt_AO',
    url: 'https://www.retailsmarterp.com',
    siteName: 'RetailSmart ERP',
    title: 'RetailSmart ERP - Ponto de Venda e Gestão Empresarial com IA em Angola',
    description: 'POS e ERP em nuvem para Angola: preços em Kwanza (Kz), NIF, IVA de 14% e facturas em português. Grátis para começar.',
    images: [{ url: '/og/home', width: 1200, height: 630, alt: 'RetailSmart ERP - Ponto de Venda e Gestão Empresarial em Angola' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RetailSmart ERP - Ponto de Venda e Gestão Empresarial com IA em Angola',
    description: 'POS e ERP em nuvem para Angola: Kwanza (Kz), NIF e IVA angolano.',
    images: ['/og/home'],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large' as const, 'max-snippet': -1 } },
  category: 'technology',
  verification: {
    google: '', // TODO: Add Google Search Console verification code
  },
  other: {
    'application-name': 'RetailSmart ERP',
    'subject': 'Software de Gestão Empresarial, Ponto de Venda, ERP, Facturação Angola',
    'classification': 'Business',
    'coverage': 'Angola',
    'distribution': 'Angola',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-512.png',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 1,
  viewportFit: 'cover',
  userScalable: true,
}

// Script to prevent flash of wrong theme (FOUC)
const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('theme') || 'system';
    var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.add(isDark ? 'dark' : 'light');
  } catch (e) {}
})();
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-AO" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`} />
            <script dangerouslySetInnerHTML={{ __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
            `}} />
          </>
        )}
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <ErrorCaptureProvider>
            {children}
          </ErrorCaptureProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
