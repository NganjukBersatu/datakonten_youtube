<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const API_URL = 'http://localhost:3000/videos'
const route = useRoute()
const router = useRouter()

const status = ref('loading') // 'loading' | 'selesai'
const konten = ref(null)
const imageSeed = ref(route.params.id)

async function jalankanProses() {
  status.value = 'loading'

  // ambil data judul konten yang lagi diproses
  const response = await fetch(API_URL)
  const data = await response.json()
  konten.value = data.find(item => String(item.ID) === String(route.params.id))

  // delay palsu 2 detik biar kelihatan "processing"
  setTimeout(() => {
    status.value = 'selesai'
  }, 2000)
}

function revisi() {
  imageSeed.value = Math.random().toString(36).slice(2)
  status.value = 'loading'
  setTimeout(() => {
    status.value = 'selesai'
  }, 2000)
}

function kembaliKeDetail() {
  router.push(`/detail/${route.params.id}`)
}

onMounted(() => {
  jalankanProses()
})
</script>

<template>
  <div class="proses-page">
    <div v-if="status === 'loading'" class="loading-state">
      <div class="spinner"></div>
      <p>Memproses konten...</p>
    </div>

    <div v-else class="result-state">
      <h2>{{ konten ? konten['Judul Konten'] : 'Hasil Proses' }}</h2>
      <img
        :src="`https://picsum.photos/seed/${imageSeed}/640/360`"
        alt="Thumbnail konten"
        class="thumbnail-hasil"
      />
      <button class="btn-kembali" @click="kembaliKeDetail">Kembali ke Detail</button>
      <button class="btn-revisi" @click="revisi">Revisi</button>
    </div>
  </div>
</template>

<style scoped>
.proses-page {
  max-width: 600px;
  margin: 60px auto;
  text-align: center;
  font-family: 'Inter', system-ui, sans-serif;
  padding: 0 20px;
}
.loading-state { padding: 60px 0; }
.spinner {
  width: 44px; height: 44px;
  border: 4px solid #E6E8EC;
  border-top-color: #E11D2E;
  border-radius: 50%;
  margin: 0 auto 16px;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.result-state h2 { font-size: 20px; margin-bottom: 16px; }
.thumbnail-hasil {
  width: 100%;
  border-radius: 14px;
  box-shadow: 0 6px 20px rgba(20,20,43,.08);
  margin-bottom: 20px;
}
.btn-kembali {
  padding: 10px 20px;
  background: #E11D2E;
  color: #fff;
  border: none;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  height: 40px;
}
.btn-kembali:hover {
     background: #C11726; }

.btn-revisi {
  padding: 10px 20px;
  background: #fff;
  color: #E11D2E;
  border: 1px solid #E11D2E;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  margin-left: 10px;
  height: 40px;
}
.btn-revisi:hover {
  background: #FDEBEB;
}

</style>