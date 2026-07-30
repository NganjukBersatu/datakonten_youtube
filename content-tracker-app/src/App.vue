<script setup>
import { ref, computed, onMounted } from 'vue'

const API_URL = 'http://localhost:3000/videos'

const contents = ref([])
const isEditing = ref(false)
const editingId = ref(null)
const pencarian = ref('')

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
  if (isEditing.value) {
    // Mode edit: kirim PUT
    await fetch(`${API_URL}/${editingId.value}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
  } else {
    // Mode tambah baru: kirim POST
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
  }

  cancelEdit()
  fetchData()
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

  await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
  fetchData()
}

onMounted(() => {
  fetchData()
})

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
    <div class="topbar">
      <div class="brand">
        <span class="brand-icon">&#9654;</span>
        <div>
          <h1>Data Konten YouTube</h1>
          <p class="subtitle">Sinkron otomatis dua arah dengan Google Spreadsheet</p>
        </div>
      </div>
      <div class="sync-pill"><span class="blip"></span> Tersinkron</div>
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

    <div class="layout">
      <!-- FORM -->
      <div class="card form-card">
        <div class="card-head">
          <h2>{{ isEditing ? 'Edit Konten' : 'Tambah Konten Baru' }}</h2>
        </div>
        <form class="card-body" @submit.prevent="submitForm">
          <div class="field">
            <label>Judul Konten</label>
            <input v-model="form.judulKonten" placeholder="Judul Konten" required />
          </div>
          <div class="field">
            <label>Kategori</label>
            <input v-model="form.kategori" placeholder="Kategori" required />
          </div>
          <div class="field">
            <label>Status</label>
            <select v-model="form.status">
              <option>Ide</option>
              <option>Draft</option>
              <option>Syuting</option>
              <option>Editing</option>
              <option>Selesai</option>
            </select>
          </div>
          <div class="field">
            <label>Penanggung Jawab</label>
            <input v-model="form.penanggungJawab" placeholder="Penanggung Jawab" required />
          </div>
          <div class="field">
            <label>Tanggal Rencana Upload</label>
            <input v-model="form.tanggalRencanaUpload" type="date" />
          </div>
          <div class="field">
            <label>Tanggal Upload</label>
            <input v-model="form.tanggalUpload" type="date" />
          </div>
          <div class="field">
            <label>Link Video</label>
            <input v-model="form.linkVideo" placeholder="Link Video" />
          </div>
          <div class="field">
            <label>Catatan</label>
            <input v-model="form.catatan" placeholder="Catatan" />
          </div>

          <div class="btn-row">
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Update' : 'Simpan' }}</button>
            <button type="button" class="btn btn-ghost" v-if="isEditing" @click="cancelEdit">Batal</button>
          </div>
        </form>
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
                <th class="sticky-col">Aksi</th>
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
                <td class="sticky-col">
                  <div class="actions">
                    <div class="icon-btn" @click="startEdit(item)" title="Edit">&#9998;</div>
                    <div class="icon-btn danger" @click="deleteItem(item.ID)" title="Hapus">&#128465;</div>
                  </div>
                </td>
              </tr>
              <tr v-if="kontenTersaring.length === 0">
                <td colspan="9" class="empty-row">Belum ada data yang cocok.</td>
              </tr>
            </tbody>
          </table>
        </div>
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

  max-width: 1180px;
  margin: 0 auto;
  padding: 32px 24px 64px;
  font-family: 'Inter', system-ui, sans-serif;
  color: var(--ink);
  background: var(--bg);
}

.topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
.brand { display: flex; align-items: center; gap: 12px; }
.brand-icon {
  width: 38px; height: 38px; border-radius: 10px;
  background: linear-gradient(135deg, var(--brand), #7C6FF0);
  color: #fff; display: flex; align-items: center; justify-content: center; font-size: 15px;
}
h1 { font-size: 21px; font-weight: 700; margin: 0; }
.subtitle { color: var(--ink-soft); font-size: 13px; margin: 2px 0 0; }
.sync-pill {
  display: flex; align-items: center; gap: 8px; background: var(--surface);
  border: 1px solid var(--line); padding: 8px 14px; border-radius: 999px;
  font-size: 12.5px; color: var(--ink-soft); box-shadow: var(--shadow);
}
.blip { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; }

.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
.stat-card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 18px; box-shadow: var(--shadow); }
.stat-card .label { font-size: 12px; color: var(--ink-soft); font-weight: 500; }
.stat-card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
.stat-card .value.brand { color: var(--brand); }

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
.btn-primary { background: var(--brand); color: #fff; }
.btn-primary:hover { background: var(--brand-hover); }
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
</style>