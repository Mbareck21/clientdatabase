'use client'
import { SessionProvider } from 'next-auth/react'
import { NotifyProvider } from '@/components/Notify'

export const AuthProvider = ({ children }) => {
    return (
        <SessionProvider>
            <NotifyProvider>{children}</NotifyProvider>
        </SessionProvider>
    )
}
