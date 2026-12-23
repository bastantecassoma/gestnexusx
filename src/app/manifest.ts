import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GestNexus - RetailSmart ERP',
    short_name: 'GestNexus',
    description: 'Sistema de Ponto de Venda e Gestão Empresarial para Angola (Kz, NIF, IVA)',
    start_url: '/account',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1e3a8a',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
