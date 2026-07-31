<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const API_URL = 'http://localhost:3000/videos'

const contents = ref([])
const isEditing = ref(false)
const editingId = ref(null)
const pencarian = ref('')
const toast = ref({ show: false, message: '', type: 'success' })
const tersinkron = ref(true)
let pollTimer = null

function tampilkanToast(message, type = 'success') {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

const emptyForm = {
  judulKonten: '',
  kategori: '',
  status: 'Draft',
  penanggungJawab: '',
  tanggalRencanaUpload: '',
  tanggalUpload: '',
  linkVideo: '',
  catatan: ''
}

const form = ref({ ...emptyForm })

async function fetchData() {
  const response = await fetch(API_URL)
  const data = await response.json()
  contents.value = data
}

async function submitForm() {
  try {
    if (isEditing.value) {
      await fetch(`${API_URL}/${editingId.value}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form.value)
      })
      tampilkanToast('Konten berhasil diupdate')
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form.value)
      })
      tampilkanToast('Konten berhasil ditambahkan')
    }

    cancelEdit()
    fetchData()
  } catch (error) {
    tampilkanToast('Gagal menyimpan konten', 'error')
  }
}

function startEdit(item) {
  isEditing.value = true
  editingId.value = item.ID
  form.value = {
    judulKonten: item['Judul Konten'],
    kategori: item.Kategori,
    status: item.Status,
    penanggungJawab: item['Penanggung Jawab'],
    tanggalRencanaUpload: item['Tanggal Rencana Upload'],
    tanggalUpload: item['Tanggal Upload'],
    linkVideo: item['Link Video'],
    catatan: item.Catatan
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelEdit() {
  isEditing.value = false
  editingId.value = null
  form.value = { ...emptyForm }
}

async function deleteItem(id) {
  const konfirmasi = confirm('Yakin mau hapus data ini?')
  if (!konfirmasi) return

  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    tampilkanToast('Konten berhasil dihapus')
    fetchData()
  } catch (error) {
    tampilkanToast('Gagal menghapus konten', 'error')
  }
}

onMounted(async () => {
  await fetchData()
  pollTimer = setInterval(cekPembaruan, 8000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

async function cekPembaruan() {
  try {
    const response = await fetch(API_URL)
    const data = await response.json()
    if (JSON.stringify(data) !== JSON.stringify(contents.value)) {
      tersinkron.value = false
    }
  } catch (e) {
    // diamkan, coba lagi di pengecekan berikutnya
  }
}

async function sinkronkan() {
  await fetchData()
  tersinkron.value = true
}

// --- Tambahan khusus tampilan (tidak mengubah logic di atas) ---
const kontenTersaring = computed(() =>
  contents.value.filter((item) =>
    (item['Judul Konten'] || '').toLowerCase().includes(pencarian.value.toLowerCase())
  )
)

function hitungStatus(status) {
  return contents.value.filter((item) => item.Status === status).length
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
</script>

<template>
  <div class="shell">
  <transition name="toast-fade">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>
    <div class="topbar">
      <div class="brand">
        <span class="brand-icon">&#9654;</span>
        <div>
         <h1>Data Konten <span class="highlight">YouTube</span></h1>
         <p class="subtitle">Klik "Sinkronkan" untuk menampilkan data terbaru dari spreadsheet</p>
        </div>
      </div>
     <button class="sync-pill" :class="{ pending: !tersinkron }" @click="sinkronkan">
  <span class="blip"></span>
  {{ tersinkron ? 'Tersinkron' : 'Data baru — Sinkronkan' }}
</button>
    </div>

    <div class="stats">
      <div class="stat-card">
        <div class="label">Total Konten</div>
        <div class="value">{{ contents.length }}</div>
      </div>
      <div class="stat-card">
        <div class="label">Draft</div>
        <div class="value">{{ hitungStatus('Draft') }}</div>
      </div>
      <div class="stat-card">
        <div class="label">Editing</div>
        <div class="value">{{ hitungStatus('Editing') }}</div>
      </div>
      <div class="stat-card">
        <div class="label">Selesai</div>
        <div class="value brand">{{ hitungStatus('Selesai') }}</div>
      </div>
      </div>
    

      <!-- TABLE -->
      <div class="card">
        <div class="card-head">
          <h2>Daftar Konten</h2>
          <div class="search">
            <input v-model="pencarian" type="text" placeholder="Cari judul..." />
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Judul</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>PJ</th>
                <th>Rencana</th>
                <th>Upload</th>
                <th>Link</th>
                <th>Catatan</th>                
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in kontenTersaring" :key="item.ID">
                <td class="title-text">{{ item['Judul Konten'] }}</td>
                <td>{{ item.Kategori }}</td>
                <td><span class="badge" :class="kelasBadge(item.Status)">{{ item.Status }}</span></td>
                <td>
                  <div class="pj">
                    <div class="avatar">{{ (item['Penanggung Jawab'] || '?')[0] }}</div>
                    {{ item['Penanggung Jawab'] }}
                  </div>
                </td>
                <td class="date-mono">{{ item['Tanggal Rencana Upload'] || '—' }}</td>
                <td class="date-mono">{{ item['Tanggal Upload'] || '—' }}</td>
                <td class="link-cell">
                  <a v-if="item['Link Video']" :href="item['Link Video']" target="_blank" title="Buka video">&#128279;</a>
                  <span v-else class="none">—</span>
                </td>
                <td class="note-cell" :title="item.Catatan">{{ item.Catatan }}</td>
              </tr>
              <tr v-if="kontenTersaring.length === 0">
                <td colspan="8" class="empty-row">Belum ada data yang cocok.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
  </div>
</template>

<style scoped>
.shell {
  --bg: #F5F6F8;
  --surface: #FFFFFF;
  --ink: #1F2430;
  --ink-soft: #6B7280;
  --line: #E6E8EC;
  --brand: #4338CA;
  --brand-soft: #EEF0FE;
  --brand-hover: #372CB0;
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
  background: var(--bg);
}

.topbar {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 24px; flex-wrap: wrap; gap: 16px;
  padding-bottom: 20px;
  border-bottom: 3px solid transparent;
  border-image: linear-gradient(90deg, #E11D2E, #E11D2E33) 1;
}

.brand { display: flex; align-items: center; gap: 12px; }
.brand-icon {
  width: 38px; height: 38px; border-radius: 10px;
  background: #E11D2E;
  color: #fff; display: flex; align-items: center; justify-content: center; font-size: 15px;
  padding-left: 2px;
}
h1 { font-size: 21px; font-weight: 700; margin: 0; }
h1 .highlight { color: #E11D2E; }
.subtitle { color: var(--ink-soft); font-size: 13px; margin: 2px 0 0; }
.sync-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--line);
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-soft);
  box-shadow: var(--shadow);
  cursor: pointer;
  font-family: inherit;
  appearance: none;
  -webkit-appearance: none;
  outline: none;
  transition: background .15s, border-color .15s;
}
.sync-pill:hover { border-color: var(--brand); }
.sync-pill .blip {
  width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0;
}
.sync-pill.pending {
  border-color: #F5A623; color: #B4720A; background: #FFF8ED;
}
.sync-pill.pending .blip {
  background: #F5A623;
  box-shadow: 0 0 0 3px rgba(245,166,35,.25);
  animation: pulse 1.4s infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 3px rgba(245,166,35,.25); }
  50% { box-shadow: 0 0 0 6px rgba(245,166,35,.12); }
}

.blip { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; }

.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
.stat-card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 18px; box-shadow: var(--shadow); }
.stat-card .label { font-size: 12px; color: var(--ink-soft); font-weight: 500; }
.stat-card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
.stat-card .value.brand { color: #1E9E5A; }

.layout { display: grid; grid-template-columns: 320px 1fr; gap: 18px; align-items: start; }
@media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }

.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); overflow: hidden; }
.card-head { padding: 16px 18px; border-bottom: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; }
.card-head h2 { font-size: 14.5px; font-weight: 600; margin: 0; }
.card-body { padding: 18px; display: flex; flex-direction: column; }

.field { margin-bottom: 12px; }
.field label { display: block; font-size: 11.5px; font-weight: 600; color: var(--ink-soft); margin-bottom: 5px; text-transform: uppercase; letter-spacing: .03em; }
.field input, .field select { width: 100%; padding: 9px 11px; border: 1px solid var(--line); border-radius: 9px; font-size: 13px; background: #FBFBFC; }
.field input:focus, .field select:focus { outline: none; border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); background: #fff; }

.btn-row { display: flex; gap: 10px; margin-top: 6px; }
.btn { flex: 1; padding: 9px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; border: 1px solid transparent; cursor: pointer; }
.btn-primary { background: #E11D2E; color: #fff; }
.btn-primary:hover { background: #C11726; }
.btn-ghost { background: #fff; color: var(--ink-soft); border-color: var(--line); }

.search { background: #FBFBFC; border: 1px solid var(--line); border-radius: 9px; padding: 7px 11px; }
.search input { border: none; background: transparent; outline: none; font-size: 12.5px; width: 160px; }

.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
thead th { text-align: left; padding: 12px 16px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--ink-soft); border-bottom: 1px solid var(--line); white-space: nowrap; }
tbody td { padding: 13px 16px; border-bottom: 1px solid var(--line); vertical-align: middle; }
tbody tr:last-child td { border-bottom: none; }
tbody tr:hover { background: #FAFAFC; }
.title-text { font-weight: 600; }

.badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 700; }
.badge-ide { background: #E6F1FB; color: #185FA5; }
.badge-draft { background: #EEF0F2; color: #6B7280; }
.badge-syuting { background: #F0E7FE; color: #6D3CAE; }
.badge-editing { background: #FFF4E0; color: #B4720A; }
.badge-selesai { background: #E7F7EF; color: #1E9E5A; }

.pj { display: flex; align-items: center; gap: 8px; }
.avatar { width: 22px; height: 22px; border-radius: 50%; background: var(--brand-soft); color: var(--brand); font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.date-mono { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--ink-soft); }
.link-cell a { color: var(--brand); text-decoration: none; font-size: 15px; }
.link-cell .none { color: #C6C9D1; font-size: 12px; }
.note-cell {
  color: var(--ink-soft); font-size: 12.5px; max-width: 140px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: help;
}
.empty-row { text-align: center; color: var(--ink-soft); padding: 24px; }

.actions { display: flex; gap: 6px; }
.icon-btn { width: 27px; height: 27px; border-radius: 7px; border: 1px solid var(--line); background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--ink-soft); }
.icon-btn:hover { background: var(--brand-soft); color: var(--brand); }
.icon-btn.danger:hover { background: #FDEBEB; color: #C0392B; }

.sticky-col {
  position: sticky; right: 0; background: var(--surface);
  box-shadow: -6px 0 8px -6px rgba(20,20,43,.08);
}
thead th.sticky-col { background: var(--surface); z-index: 2; }
tbody tr:hover .sticky-col { background: #FAFAFC; }

.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background: var(--ink);
  color: white;
  padding: 12px 20px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  box-shadow: var(--shadow);
  z-index: 1000;
}
.toast.success { background: #16803C; }
.toast.error { background: #C0392B; }

.toast-fade-enter-active, .toast-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.toast-fade-enter-from, .toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>