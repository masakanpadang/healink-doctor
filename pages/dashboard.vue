<template>
  <div class="flex flex-col w-full min-h-[100vh] bg-[#f0f0f0]">
    <!-- Header -->
    <div class="text-base font-bold text-white bg-[#3b62f0] p-[16px] flex items-center gap-2 shadow-xl">
      <img src="/assets/image/healink.png" class="w-[32px] h-[32px]" />
      Healink
    </div>

    <!-- Incoming Call Notification - Full Width Section -->
    <div 
      v-if="incomingCall" 
      class="w-full bg-gradient-to-r from-green-500 to-green-600 text-white p-4 md:p-6 shadow-lg animate-pulse-slow"
    >
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <!-- Call Info -->
          <div class="flex items-center gap-4 flex-1">
            <div class="text-4xl md:text-5xl animate-bounce">📞</div>
            <div>
              <p class="font-bold text-xl md:text-2xl">Panggilan Masuk!</p>
              <p class="text-base md:text-lg">{{ incomingCall.callerFullName }}</p>
              <p class="text-sm md:text-base opacity-90">mengajak Anda untuk meeting</p>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="flex gap-3 w-full md:w-auto">
            <NuxtLink :to="`/participant/${incomingCall.roomId}/room`" class="flex-1 md:flex-none">
              <button class="w-full md:w-auto px-6 md:px-8 py-3 md:py-4 bg-white text-green-600 rounded-lg hover:bg-gray-100 font-bold text-base md:text-lg shadow-md transition-all">
                ✅ Terima Panggilan
              </button>
            </NuxtLink>
            <button 
              @click="declineCall"
              class="flex-1 md:flex-none px-6 md:px-8 py-3 md:py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold text-base md:text-lg shadow-md transition-all"
            >
              ❌ Tolak
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex flex-col md:flex-row flex-1 p-[16px] gap-4">
      
      <!-- Left Panel - Daftar Dokter -->
      <div class="flex flex-col w-full md:w-[45%] bg-white rounded-xl shadow-lg p-4 md:p-6">
        <!-- Add Doctor Button (Full Width, No Title) -->
        <button 
          @click="showAddDoctorModal = true"
          class="w-full px-4 md:px-6 py-3 bg-blue-500 text-white text-base md:text-lg font-semibold rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-4 md:mb-6"
        >
          Tambahkan dokter
        </button>

        <!-- Daftar Dokter -->
        <h3 class="text-lg md:text-xl font-bold mb-3 md:mb-4">Daftar dokter</h3>
        
        <div class="flex flex-col gap-3 overflow-y-auto max-h-[400px] md:max-h-[500px]">
          <!-- My Approved Doctors -->
          <div 
            v-for="doctor in myApprovedDoctors" 
            :key="doctor.id"
            class="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
          >
            <div class="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-3xl md:text-4xl">
              👨‍⚕️
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-sm md:text-base truncate">{{ doctor.doctorFullName }}</p>
            </div>
            <div class="flex gap-2 w-full sm:w-auto">
              <button 
                @click="initiateMeet(doctor)"
                class="flex-1 sm:flex-none px-3 md:px-4 py-2 bg-blue-500 text-white text-xs md:text-sm rounded-lg hover:bg-blue-600 whitespace-nowrap"
              >
                📞 Meet
              </button>
              <button 
                @click="removeDoctor(doctor.id)"
                class="flex-1 sm:flex-none px-3 md:px-4 py-2 bg-red-500 text-white text-xs md:text-sm rounded-lg hover:bg-red-600 whitespace-nowrap"
              >
                🗑️ Hapus
              </button>
            </div>
          </div>

          <!-- Pending Requests (dokter yang menunggu saya ACC) -->
          <div 
            v-for="request in pendingRequestsToMe" 
            :key="request.id"
            class="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
          >
            <div class="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-3xl md:text-4xl">
              👨‍⚕️
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-sm md:text-base truncate">{{ request.requesterFullName }}</p>
              <p class="text-xs text-yellow-600">Meminta untuk menambahkan Anda</p>
            </div>
            <div class="flex gap-2 w-full sm:w-auto">
              <button 
                @click="approveRequest(request.id)"
                class="flex-1 sm:flex-none px-3 md:px-4 py-2 bg-green-500 text-white text-xl md:text-2xl rounded-lg hover:bg-green-600"
                title="Terima"
              >
                ✅
              </button>
              <button 
                @click="rejectRequest(request.id)"
                class="flex-1 sm:flex-none px-3 md:px-4 py-2 bg-red-500 text-white text-xl md:text-2xl rounded-lg hover:bg-red-600"
                title="Tolak"
              >
                ❌
              </button>
            </div>
          </div>

          <!-- My Pending Requests (yang saya tambahkan tapi belum di-ACC) -->
          <div 
            v-for="myRequest in myPendingRequests" 
            :key="myRequest.id"
            class="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-gray-50 border border-gray-300 rounded-lg"
          >
            <div class="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center text-3xl md:text-4xl">
              👨‍⚕️
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-sm md:text-base truncate">{{ myRequest.doctorFullName }}</p>
              <p class="text-xs text-gray-500">Menunggu persetujuan dari dokter</p>
            </div>
            <button 
              @click="cancelRequest(myRequest.id)"
              class="w-full sm:w-auto px-3 md:px-4 py-2 bg-gray-400 text-white text-xs md:text-sm rounded-lg hover:bg-gray-500 whitespace-nowrap"
            >
              Batalkan
            </button>
          </div>

          <!-- Empty State -->
          <div v-if="myApprovedDoctors.length === 0 && pendingRequestsToMe.length === 0 && myPendingRequests.length === 0" class="text-center text-gray-500 py-8 text-sm">
            Belum ada dokter
          </div>
        </div>
      </div>

      <!-- Right Panel - Join As (Proctor Only) -->
      <div class="flex flex-col w-full md:w-[55%] bg-white rounded-xl shadow-lg p-6 md:p-8 items-center justify-center min-h-[300px] md:min-h-0">
        <p class="text-[#3b62f0] font-bold text-2xl md:text-3xl mb-4 md:mb-6 text-center">{{ greetingMessage }}</p>
        
        <p class="text-[#3b62f0] font-bold text-sm md:text-base mb-3 md:mb-4">Join As:</p>

        <img src="/assets/image/connect.png" class="w-[140px] md:w-[180px] my-3 md:my-4" />

        <!-- Only Proctor Button -->
        <NuxtLink to="/participant" class="w-full max-w-md">
          <button class="w-full mt-3 md:mt-4 text-base bg-[#fe5b19] text-white rounded-lg px-4 py-3 hover:bg-[#e55217] focus:outline-none focus:ring-2 focus:ring-[#e55217] font-semibold">
            Proctor
          </button>
        </NuxtLink>

        <div class="mt-8 md:mt-12">
          <button @click="handleLogout" class="font-medium text-red-600 hover:underline text-base md:text-lg">
            Logout
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Add Doctor Modal -->
  <div 
    v-if="showAddDoctorModal" 
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click.self="closeAddDoctorModal"
  >
    <div class="bg-white rounded-xl p-6 w-full max-w-md">
      <h3 class="text-xl font-bold mb-4">Tambah Dokter Baru</h3>
      
      <form @submit.prevent="addDoctor">
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Username Dokter</label>
          <input 
            type="text" 
            v-model="newDoctorUsername"
            placeholder="Masukkan username dokter"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p class="text-xs text-gray-500 mt-1">Dokter akan menerima permintaan persetujuan</p>
        </div>

        <div v-if="addDoctorError" class="mb-4 text-red-600 text-sm">
          {{ addDoctorError }}
        </div>

        <div class="flex gap-2">
          <button 
            type="button"
            @click="closeAddDoctorModal"
            class="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
          >
            Batal
          </button>
          <button 
            type="submit"
            :disabled="addingDoctor"
            class="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {{ addingDoctor ? 'Menambahkan...' : 'Tambah' }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Meet Modal -->
  <div 
    v-if="showMeetModal" 
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click.self="closeMeetModal"
  >
    <div class="bg-white rounded-xl p-6 w-full max-w-md">
      <h3 class="text-xl font-bold mb-4">Lakukan Meet dengan {{ selectedDoctor?.doctorFullName }}</h3>
      
      <p class="mb-4 text-gray-600">Pilih role untuk memulai meeting:</p>

      <div class="flex flex-col gap-2">
        <NuxtLink :to="`/participant`" class="w-full">
          <button class="w-full px-4 py-3 bg-[#fe5b19] text-white rounded-lg hover:bg-[#e55217] font-semibold">
            Join as Proctor
          </button>
        </NuxtLink>
        <button 
          @click="closeMeetModal"
          class="w-full px-4 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
        >
          Batal
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore'

const router = useRouter()
const { $firestore } = useNuxtApp()

// State
const showAddDoctorModal = ref(false)
const showMeetModal = ref(false)
const newDoctorUsername = ref('')
const addDoctorError = ref('')
const addingDoctor = ref(false)
const selectedDoctor = ref(null)
const currentUser = ref(null)
const incomingCall = ref(null)

// Doctors data
const myApprovedDoctors = ref([])
const pendingRequestsToMe = ref([])
const myPendingRequests = ref([])

const greetingMessage = computed(() => {
  if (!currentUser.value) return 'Selamat Datang!'
  const firstName = currentUser.value.fullName?.split(' ')[0] || 'Dokter'
  return `Halo, ${firstName}!`
})

const handleLogout = () => {
  if (confirm('Apakah Anda yakin ingin logout?')) {
    localStorage.removeItem('user')
    router.push('/login')
  }
}

const closeAddDoctorModal = () => {
  showAddDoctorModal.value = false
  newDoctorUsername.value = ''
  addDoctorError.value = ''
}

const closeMeetModal = () => {
  showMeetModal.value = false
  selectedDoctor.value = null
}

const initiateMeet = (doctor) => {
  selectedDoctor.value = doctor
  showMeetModal.value = true
}

const addDoctor = async () => {
  addDoctorError.value = ''
  addingDoctor.value = true

  try {
    const usersRef = collection($firestore, 'users')
    const q = query(usersRef, where('username', '==', newDoctorUsername.value))
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      addDoctorError.value = 'Username dokter tidak ditemukan'
      addingDoctor.value = false
      return
    }

    const doctorData = querySnapshot.docs[0].data()
    const doctorId = querySnapshot.docs[0].id

    if (doctorId === currentUser.value.id) {
      addDoctorError.value = 'Tidak dapat menambahkan diri sendiri'
      addingDoctor.value = false
      return
    }

    const doctorListRef = collection($firestore, 'doctor-lists')
    const existingQuery = query(
      doctorListRef, 
      where('requesterId', '==', currentUser.value.id),
      where('doctorId', '==', doctorId)
    )
    const existingSnapshot = await getDocs(existingQuery)

    if (!existingSnapshot.empty) {
      addDoctorError.value = 'Permintaan sudah ada atau dokter sudah dalam daftar'
      addingDoctor.value = false
      return
    }

    await addDoc(doctorListRef, {
      requesterId: currentUser.value.id,
      requesterFullName: currentUser.value.fullName,
      requesterUsername: currentUser.value.username,
      doctorId: doctorId,
      doctorFullName: doctorData.fullName || doctorData.fullname,
      doctorUsername: doctorData.username,
      status: 'pending',
      createdAt: new Date().toISOString()
    })

    closeAddDoctorModal()
    alert('Permintaan berhasil dikirim! Menunggu persetujuan dari dokter.')
  } catch (error) {
    console.error('Error adding doctor:', error)
    addDoctorError.value = 'Terjadi kesalahan saat mengirim permintaan'
  } finally {
    addingDoctor.value = false
  }
}

const approveRequest = async (requestId) => {
  try {
    const doctorListRef = collection($firestore, 'doctor-lists')
    const requestDoc = await getDocs(query(doctorListRef, where('__name__', '==', requestId)))
    
    if (requestDoc.empty) {
      alert('Request tidak ditemukan')
      return
    }
    
    const requestData = requestDoc.docs[0].data()
    const requestRef = doc($firestore, 'doctor-lists', requestId)
    
    await updateDoc(requestRef, {
      status: 'approved',
      approvedAt: new Date().toISOString()
    })
    
    await addDoc(doctorListRef, {
      requesterId: currentUser.value.id,
      requesterFullName: currentUser.value.fullName,
      requesterUsername: currentUser.value.username,
      doctorId: requestData.requesterId,
      doctorFullName: requestData.requesterFullName,
      doctorUsername: requestData.requesterUsername,
      status: 'approved',
      createdAt: new Date().toISOString(),
      approvedAt: new Date().toISOString()
    })
    
    alert('Permintaan disetujui! Dokter telah ditambahkan ke daftar Anda.')
  } catch (error) {
    console.error('Error approving request:', error)
    alert('Terjadi kesalahan saat menyetujui permintaan')
  }
}

const rejectRequest = async (requestId) => {
  if (!confirm('Apakah Anda yakin ingin menolak permintaan ini?')) return
  
  try {
    const requestRef = doc($firestore, 'doctor-lists', requestId)
    await deleteDoc(requestRef)
    alert('Permintaan ditolak')
  } catch (error) {
    console.error('Error rejecting request:', error)
    alert('Terjadi kesalahan saat menolak permintaan')
  }
}

const cancelRequest = async (requestId) => {
  if (!confirm('Apakah Anda yakin ingin membatalkan permintaan ini?')) return
  
  try {
    const requestRef = doc($firestore, 'doctor-lists', requestId)
    await deleteDoc(requestRef)
  } catch (error) {
    console.error('Error canceling request:', error)
    alert('Terjadi kesalahan saat membatalkan permintaan')
  }
}

const removeDoctor = async (relationId) => {
  if (!confirm('Apakah Anda yakin ingin menghapus dokter dari daftar?')) return
  
  try {
    const relationRef = doc($firestore, 'doctor-lists', relationId)
    const relationDoc = await getDocs(query(collection($firestore, 'doctor-lists'), where('__name__', '==', relationId)))
    
    if (!relationDoc.empty) {
      const relationData = relationDoc.docs[0].data()
      await deleteDoc(relationRef)
      
      const reciprocalQuery = query(
        collection($firestore, 'doctor-lists'),
        where('requesterId', '==', relationData.doctorId),
        where('doctorId', '==', currentUser.value.id),
        where('status', '==', 'approved')
      )
      const reciprocalDocs = await getDocs(reciprocalQuery)
      
      if (!reciprocalDocs.empty) {
        await deleteDoc(doc($firestore, 'doctor-lists', reciprocalDocs.docs[0].id))
      }
    }
    
    alert('Dokter berhasil dihapus dari daftar')
  } catch (error) {
    console.error('Error removing doctor:', error)
    alert('Terjadi kesalahan saat menghapus dokter')
  }
}

const loadDoctorRelations = () => {
  if (!currentUser.value) return

  const doctorListRef = collection($firestore, 'doctor-lists')
  
  const q1 = query(
    doctorListRef, 
    where('requesterId', '==', currentUser.value.id),
    where('status', '==', 'approved')
  )
  
  const q2 = query(
    doctorListRef,
    where('doctorId', '==', currentUser.value.id),
    where('status', '==', 'pending')
  )
  
  const q3 = query(
    doctorListRef,
    where('requesterId', '==', currentUser.value.id),
    where('status', '==', 'pending')
  )

  onSnapshot(q1, (snapshot) => {
    myApprovedDoctors.value = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  })

  onSnapshot(q2, (snapshot) => {
    pendingRequestsToMe.value = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  })

  onSnapshot(q3, (snapshot) => {
    myPendingRequests.value = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  })
}

// Listen for incoming calls
const listenForIncomingCalls = () => {
  if (!currentUser.value) return

  const activeCallsRef = collection($firestore, 'active-calls')
  const q = query(
    activeCallsRef,
    where('receiverId', '==', currentUser.value.id),
    where('status', '==', 'calling')
  )

  onSnapshot(q, (snapshot) => {
    if (!snapshot.empty) {
      const callData = snapshot.docs[0].data()
      incomingCall.value = {
        id: snapshot.docs[0].id,
        ...callData
      }
      console.log('📞 Incoming call from:', callData.callerFullName)
      
      // Play notification sound (optional)
      playNotificationSound()
    } else {
      incomingCall.value = null
    }
  })
}

// Decline incoming call
const declineCall = async () => {
  if (!incomingCall.value) return
  
  try {
    const callRef = doc($firestore, 'active-calls', incomingCall.value.id)
    await deleteDoc(callRef)
    incomingCall.value = null
  } catch (error) {
    console.error('Error declining call:', error)
  }
}

// Play notification sound
const playNotificationSound = () => {
  try {
    const audio = new Audio('/notification.mp3') // Tambahkan file sound di public folder
    audio.play().catch(e => console.log('Could not play sound:', e))
  } catch (e) {
    console.log('Notification sound not available')
  }
}

onMounted(() => {
  if (process.client) {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/login')
      return
    }
    
    try {
      currentUser.value = JSON.parse(userStr)
      loadDoctorRelations()
      listenForIncomingCalls() // Listen for incoming calls
    } catch (e) {
      console.error('Error parsing user data:', e)
      router.push('/login')
    }
  }
})
</script>

<style scoped>
@keyframes pulse-slow {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.95;
  }
}

.animate-pulse-slow {
  animation: pulse-slow 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-bounce {
  animation: bounce 1s ease-in-out infinite;
}
</style>