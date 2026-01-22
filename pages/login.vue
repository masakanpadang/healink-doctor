<template>
  <div class="flex flex-col w-full h-[100vh] bg-[#f6f6f6]">
    <div class="text-base font-bold text-white bg-[#3b62f0] p-[16px] flex items-center gap-2 shadow-xl">
      <img src="/assets/image/healink.png" class="w-[32px] h-[32px]" />
      Healink
    </div>

    <div class="flex flex-1 p-[16px] items-center justify-center">
      <div class="flex flex-col bg-white w-full max-w-md p-[32px] shadow-lg rounded-xl items-center">
        
        <h2 class="text-2xl font-bold text-[#3b62f0] mb-2">Selamat datang!</h2>
        <p class="text-gray-500 mb-6 text-center">Masukkan username dan password untuk memulai menggunakan aplikasi</p>

        <form @submit.prevent="handleLogin" class="w-full flex flex-col gap-4">
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input 
              type="text" 
              id="username" 
              name="username" 
              v-model="username"
              placeholder="johndoe" 
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b62f0]" 
            />
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              id="password" 
              name="password" 
              v-model="password"
              placeholder="••••••••" 
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b62f0]" 
            />
          </div>

          <!-- Error message -->
          <div v-if="errorMessage" class="text-red-600 text-sm text-center">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            :disabled="loading"
            class="mt-4 bg-[#3b62f0] text-white rounded-lg px-2 py-3 font-semibold hover:bg-[#244fec] focus:outline-none focus:ring-2 focus:ring-[#244fec] w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
        </form>

        <div class="mt-6 w-full text-sm text-center">
          <p class="text-gray-600">
            Belum punya akun?
            <NuxtLink to="/register" class="font-medium text-[#fe5b19] hover:underline">
              Daftar di sini
            </NuxtLink>
          </p>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { collection, query, where, getDocs } from 'firebase/firestore'
import bcrypt from 'bcryptjs'

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)
const router = useRouter()

const { $firestore } = useNuxtApp()

const handleLogin = async () => {
  errorMessage.value = ''
  loading.value = true

  try {
    // Query Firestore for user with matching username
    const usersRef = collection($firestore, 'users')
    const q = query(usersRef, where('username', '==', username.value))
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      errorMessage.value = 'Username atau password salah'
      loading.value = false
      return
    }

    // Get the first matching user
    const userDoc = querySnapshot.docs[0]
    const userData = userDoc.data()

    // Verify password
    const passwordMatch = await bcrypt.compare(password.value, userData.password)

    if (!passwordMatch) {
      errorMessage.value = 'Username atau password salah'
      loading.value = false
      return
    }

    // Store user data in localStorage (without password)
    const userToStore = {
      id: userDoc.id,              // This is now userId (user1, user2, etc)
      userId: userData.userId,      // Custom userId field
      username: userData.username,
      fullName: userData.fullName,
      role: userData.role
    }

    localStorage.setItem('user', JSON.stringify(userToStore))

    // Redirect to dashboard
    router.push('/dashboard')
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Terjadi kesalahan saat login. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

// Redirect if already logged in
onMounted(() => {
  if (process.client) {
    const user = localStorage.getItem('user')
    if (user) {
      router.push('/dashboard')
    }
  }
})
</script>