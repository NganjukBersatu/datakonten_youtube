<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const API_URL = 'http://localhost:3000/videos'
const route = useRoute()
const router = useRouter()

const konten = ref(null)
const loading = ref(true)

async function fetchDetail() {
  loading.value = true
  const response = await fetch(API_URL)
  const data = await response.json()
  konten.value = data.find(item => String(item.ID) === String(route.params.id))
  loading.value = false
}

function kembali() {
  router.push('/')
}

function kelasBadge(status) {
  const peta = {
    Ide: 'badge-ide',
    Draft: 'badge-draft',
    Syuting: 'badge-syuting',
    Editing: 'badge-editing',
    Selesai: 'badge-selesai'
  }
  return peta[status] || 'badge-draft'
}

onMounted(() => {
  fetchDetail()
})
</script>

<template>
  <div class="detail-shell">
    <button class="back-btn" @click="kembali">&#8592; Kembali ke Daftar</button>

    <div v-if="loading" class="empty-state">Memuat detail konten...</div>

    <div v-else-if="!konten" class="empty-state">
      Konten tidak ditemukan.
    </div>

    <div v-else class="detail-card">
      <div class="detail-header">
  <div>
    <h1>{{ konten['Judul Konten'] }}</h1>
    <p class="detail-sub">{{ konten.Kategori }} · #{{ konten.ID }}</p>
  </div>
  <div class="header-actions">
  <router-link :to="`/proses/${route.params.id}`" class="btn-proses">
    Proses
  </router-link>
  <span class="badge" :class="kelasBadge(konten.Status)">{{ konten.Status }}</span>
</div>
</div>

      <div class="detail-grid">
        <div class="detail-item">
          <label>Penanggung Jawab</label>
          <p>{{ konten['Penanggung Jawab'] || '—' }}</p>
        </div>
        <div class="detail-item">
          <label>Talent</label>
          <p>{{ konten.Talent || 'Tidak ada' }}</p>
        </div>
        <div class="detail-item">
          <label>Durasi</label>
          <p>{{ konten.Durasi || '—' }}</p>
        </div>
        <div class="detail-item">
          <label>Tanggal Rencana Upload</label>
          <p>{{ konten['Tanggal Rencana Upload'] || '—' }}</p>
        </div>
        <div class="detail-item">
          <label>Tanggal Upload</label>
          <p>{{ konten['Tanggal Upload'] || '—' }}</p>
        </div>
        <div class="detail-item">
          <label>Link Video</label>
          <p>
            <a v-if="konten['Link Video']" :href="konten['Link Video']" target="_blank">{{ konten['Link Video'] }}</a>
            <span v-else>—</span>
          </p>
        </div>
      </div>

      <div class="detail-item full">
        <label>Script</label>
        <p class="script-box">{{ konten.Script || 'Belum ada script.' }}</p>
      </div>

      <div class="detail-item full">
        <label>Catatan</label>
        <p>{{ konten.Catatan || '—' }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-shell {
  --bg: #F5F6F8;
  --surface: #FFFFFF;
  --ink: #1F2430;
  --ink-soft: #6B7280;
  --line: #E6E8EC;
  --brand: #4338CA;
  --radius: 14px;
  --shadow: 0 1px 2px rgba(20,20,43,.04), 0 6px 20px rgba(20,20,43,.06);

  max-width: 100vw;
  width: 100vw;
  margin-left: calc(-50vw + 50%);
  margin-right: calc(-50vw + 50%);
  box-sizing: border-box;
  padding: 32px 24px 64px;
  font-family: 'Inter', system-ui, sans-serif;
  color: var(--ink);
  min-height: 100vh;
  background: var(--bg);
}

.back-btn {
  background: none;
  border: none;
  color: #E11D2E;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 30px;
  padding: 0;
}
.back-btn:hover { text-decoration: underline; }

.detail-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 28px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;          
  gap: 12px;  
  border-bottom: 3px solid transparent;
  border-image: linear-gradient(90deg, #E11D2E, #E11D2E33) 1;
  padding-bottom: 18px;
  margin-bottom: 18px;
}
.detail-header h1 { font-size: 20px; margin: 0 0 4px; }
.detail-sub { color: var(--ink-soft); font-size: 13px; margin: 0; }

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.btn-proses {
  display: inline-block;
  padding: 8px 18px;
  background: #E11D2E;
  color: #fff;
  padding: 5px 16px;       
  border-radius: 999px;    
  font-size: 11.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}
.btn-proses:hover {
  background: #E11D2E;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 18px;
}

.detail-item label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .04em;
  color: var(--ink-soft);
  margin-bottom: 4px;
}
.detail-item p { margin: 0; font-size: 14px; }
.detail-item a { color: #E11D2E; word-break: break-all; }
.detail-item.full { margin-bottom: 18px; }

.script-box {
  background: #FBFBFC;
  border: 1px solid var(--line);
  border-radius: 9px;
  padding: 14px;
  white-space: pre-wrap;
  line-height: 1.6;
}

.badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 700; }
.badge-ide { background: #E6F1FB; color: #185FA5; }
.badge-draft { background: #EEF0F2; color: #6B7280; }
.badge-syuting { background: #F0E7FE; color: #6D3CAE; }
.badge-editing { background: #FFF4E0; color: #B4720A; }
.badge-selesai { background: #E7F7EF; color: #1E9E5A; }

.empty-state { text-align: center; padding: 60px 0; color: var(--ink-soft); }
</style>