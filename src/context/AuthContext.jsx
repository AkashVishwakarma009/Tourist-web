import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { ref, set, get, update } from 'firebase/database'
import { auth, db } from '../firebase/config'

const AuthContext = createContext(null)

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole]       = useState(null)
  const [loading, setLoading]         = useState(true)

  // Listen to Firebase auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        try {
          const snap = await get(ref(db, `users/${user.uid}/role`))
          setUserRole(snap.exists() ? snap.val() : 'user')
        } catch {
          setUserRole('user')
        }
      } else {
        setUserRole(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  // Register a new user
  const register = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: name })
    // Use update() not set() — set() would overwrite existing data (bookings etc.)
    await update(ref(db, `users/${cred.user.uid}`), {
      name,
      email,
      role: 'user',
      createdAt: Date.now(),
    })
    setUserRole('user')
    return cred
  }

  // Login
  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password)

  // Logout
  const logout = () => signOut(auth)

  const value = { currentUser, userRole, loading, register, login, logout }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
