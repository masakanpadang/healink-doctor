<template>
  <div class="flex flex-col w-full h-[100vh] bg-[#f6f6f6]">
    <div class="text-base font-bold text-white bg-[#3b62f0] p-[16px] flex items-center gap-2 shadow-xl">
      <img src="/assets/image/healink.png" class="w-[32px] h-[32px]" />
      Healink
    </div>

    <div class="flex flex-1 p-[16px] items-center justify-center">
      <div class="flex flex-col bg-white w-full max-w-md p-[32px] shadow-lg rounded-xl items-center">
        
        <h2 class="text-2xl font-bold text-[#3b62f0] mb-2">Buat Akun Anda</h2>
        <p class="text-gray-500 mb-6">Isi data di bawah ini untuk memulai.</p>

        <form @submit.prevent="handleRegister" class="w-full flex flex-col gap-4">

          <div>
            <label for="fullname" class="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input 
              type="text" 
              id="fullname" 
              name="fullname" 
              v-model="fullname"
              placeholder="Dr. John Doe"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b62f0]" 
            />
          </div>
          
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
              minlength="6"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b62f0]"
            />
            <p class="text-xs text-gray-500 mt-1">Minimal 6 karakter</p>
          </div>
          
          <div>
            <label for="confirm_password" class="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password</label>
            <input 
              type="password" 
              id="confirm_password" 
              name="confirm_password" 
              v-model="confirmPassword"
              placeholder="••••••••"
              required
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3b62f0]"
            />
          </div>

          <!-- Error/Success message -->
          <div v-if="errorMessage" class="text-red-600 text-sm text-center">
            {{ errorMessage }}
          </div>
          <div v-if="successMessage" class="text-green-600 text-sm text-center">
            {{ successMessage }}
          </div>

          <button 
            type="submit" 
            :disabled="loading"
            class="mt-4 bg-[#3b62f0] text-white rounded-lg px-2 py-3 font-semibold hover:bg-[#244fec] focus:outline-none focus:ring-2 focus:ring-[#244fec] w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Mendaftar...' : 'Daftar' }}
          </button>
        </form>

        <div class="mt-6 text-sm">
          <p class="text-gray-600">
            Sudah punya akun?
            <NuxtLink to="/login" class="font-medium text-[#fe5b19] hover:underline">
              Login di sini
            </NuxtLink>
          </p>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { collection, query, where, getDocs, setDoc, doc, orderBy, limit } from 'firebase/firestore'
import bcrypt from 'bcryptjs'

const fullname = ref('')
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const loading = ref(false)
const router = useRouter()

const { $firestore } = useNuxtApp()

// Function to generate next user ID
const getNextUserId = async () => {
  try {
    const usersRef = collection($firestore, 'users')
    
    // Get the last user by ID
    const q = query(usersRef, orderBy('userId', 'desc'), limit(1))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      // First user
      return 'user1'
    }
    
    const lastUser = querySnapshot.docs[0].data()
    const lastUserId = lastUser.userId
    
    // Extract number from userId (e.g., "user5" -> 5)
    const lastNumber = parseInt(lastUserId.replace('user', ''))
    const nextNumber = lastNumber + 1
    
    return `user${nextNumber}`
  } catch (error) {
    console.error('Error generating user ID:', error)
    // Fallback to timestamp-based ID if error occurs
    return `user${Date.now()}`
  }
}

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  try {
    // Validate passwords match
    if (password.value !== confirmPassword.value) {
      errorMessage.value = 'Password dan konfirmasi password tidak cocok'
      loading.value = false
      return
    }

    // Validate password length
    if (password.value.length < 6) {
      errorMessage.value = 'Password minimal 6 karakter'
      loading.value = false
      return
    }

    // Check if username already exists
    const usersRef = collection($firestore, 'users')
    const q = query(usersRef, where('username', '==', username.value))
    const querySnapshot = await getDocs(q)

    if (!querySnapshot.empty) {
      errorMessage.value = 'Username sudah digunakan'
      loading.value = false
      return
    }

    // Generate next user ID
    const nextUserId = await getNextUserId()

    // Hash password
    const saltRounds = 10
    const hashedPassword = await bcrypt.hash(password.value, saltRounds)

    // Create user document with custom ID
    const userDoc = {
      userId: nextUserId,           // Custom ID: user1, user2, etc
      fullName: fullname.value,
      username: username.value,
      password: hashedPassword,
      role: 'doctor',
      createdAt: new Date().toISOString()
    }

    // Use setDoc with custom document ID
    await setDoc(doc($firestore, 'users', nextUserId), userDoc)

    successMessage.value = `Registrasi berhasil! ID Anda: ${nextUserId}. Mengalihkan ke halaman login...`
    
    // Clear form
    fullname.value = ''
    username.value = ''
    password.value = ''
    confirmPassword.value = ''

    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push('/login')
    }, 2000)

  } catch (error) {
    console.error('Registration error:', error)
    errorMessage.value = 'Terjadi kesalahan saat registrasi. Silakan coba lagi.'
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