import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  loading: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  checkSession: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      isAdmin: false,

      signIn: async (email: string, password: string) => {
        set({ loading: true })
        
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          set({ loading: false })
          return { error }
        }

        set({ 
          user: data.user, 
          isAdmin: email.includes('admin') || email === 'admin@lacasa.com',
          loading: false 
        })
        
        return { error: null }
      },

      signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null, isAdmin: false })
      },

      checkSession: async () => {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          set({ 
            user: session.user,
            isAdmin: session.user.email?.includes('admin') || false 
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAdmin: state.isAdmin }),
    }
  )
)

export const useAuth = () => useAuthStore()