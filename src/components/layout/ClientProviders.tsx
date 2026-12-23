'use client'

import { ReactNode } from 'react'
import { DocumentViewerProvider } from '@/components/ui/document-viewer-context'
import { WebSocketProvider } from '@/components/providers/WebSocketProvider'
import { SidebarProvider } from '@/components/layout/Sidebar'
import { PWARegister } from '@/components/providers/PWARegister'

interface ClientProvidersProps {
  children: ReactNode
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <WebSocketProvider>
      <SidebarProvider>
        <PWARegister />
        <DocumentViewerProvider>
          {children}
        </DocumentViewerProvider>
      </SidebarProvider>
    </WebSocketProvider>
  )
}
