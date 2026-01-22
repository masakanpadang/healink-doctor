<template>
  <div class="flex flex-col w-full min-h-screen bg-[#f6f6f6]">
    <!-- Header with Back Button -->
    <div class="text-base font-bold text-white bg-[#3b62f0] p-[16px] flex items-center gap-2 shadow-xl">
      <button 
        @click="goToDashboard"
        class="mr-2 p-2 hover:bg-[#2a4ed0] rounded-lg transition-colors"
        title="Kembali ke Dashboard"
      >
        ← 
      </button>
      <img src="/assets/image/healink.png" class="w-[32px] h-[32px]" />
      Healink
    </div>

    <!-- Main Content -->
    <div class="flex flex-1 items-center justify-center p-4">
      <div class="flex flex-col gap-6 w-full max-w-[500px]">
        
        <!-- Section Join Room ID -->
        <div class="flex flex-col p-[16px] bg-white rounded-xl shadow-lg gap-4">
          <h3 class="text-center text-lg font-semibold text-gray-800">Join Meeting Room</h3>
          <p class="text-center text-sm text-gray-600">Masukkan Room ID untuk bergabung</p>
          
          <input 
            type="text" 
            class="text-sm border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-[#fe5b19] text-center" 
            placeholder="Masukkan Room ID" 
            v-model="roomID"
          />
          
          <NuxtLink :to="`/participant/${roomID}/room`" class="w-full">
            <button 
              :disabled="!roomID"
              class="w-full flex items-center justify-center text-base bg-[#fe5b19] text-white rounded-lg px-4 py-3 hover:bg-[#e55217] focus:outline-none focus:ring-2 focus:ring-[#e55217] disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              Join Room
            </button>
          </NuxtLink>
        </div>

        <!-- Back to Dashboard Button -->
        <div class="flex flex-col p-[16px] bg-gray-100 rounded-xl shadow-md">
          <button 
            @click="goToDashboard"
            class="w-full flex items-center justify-center text-base bg-gray-600 text-white rounded-lg px-4 py-3 hover:bg-gray-700 focus:outline-none font-semibold"
          >
            ← Kembali ke Dashboard
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const roomID = ref('')

const goToDashboard = () => {
  router.push('/dashboard')
}
</script>