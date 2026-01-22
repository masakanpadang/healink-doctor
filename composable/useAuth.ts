// composables/useAuth.ts
import { ref } from 'vue'
import { useRouter } from 'vue-router'

export const useAuth = () => {
  const router = useRouter()
  const user = ref(null)
  const isAuthenticated = ref(false)

  // Check if user is logged in
  const checkAuth = () => {
    if (process.client) {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          user.value = JSON.parse(userStr)
          isAuthenticated.value = true
          return true
        } catch (e) {
          console.error('Error parsing user data:', e)
          logout()
          return false
        }
      }
      isAuthenticated.value = false
      return false
    }
    return false
  }

  // Get current user
  const getCurrentUser = () => {
    if (process.client) {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          return JSON.parse(userStr)
        } catch (e) {
          console.error('Error parsing user data:', e)
          return null
        }
      }
    }
    return null
  }

  // Logout
  const logout = () => {
    if (process.client) {
      localStorage.removeItem('user')
      user.value = null
      isAuthenticated.value = false
      router.push('/login')
    }
  }

  // Require authentication
  const requireAuth = () => {
    if (!checkAuth()) {
      router.push('/login')
      return false
    }
    return true
  }

  return {
    user,
    isAuthenticated,
    checkAuth,
    getCurrentUser,
    logout,
    requireAuth
  }
}