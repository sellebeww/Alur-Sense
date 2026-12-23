import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ME, useApp } from '../store.tsx'
import { Confirm, Empty, Field, Notice, PageHeader, Pills, SearchBox, Tabs, dt } from '../ui.tsx'

export function Notifications() {
  const { notifs, audit, readNotif } = useApp()
  const nav = useNavigate(), [f, setF] = useState('Semua'), [tab, setTab] = useState('Notifikasi')
  const list = notifs.filter((n) => f === 'Semua' || n.type === f)
  return (
    <>
      <PageHeader title="Notifikasi" sub="Pembaruan investigasi, persetujuan, dan aktivitas jaringan."><button className="btn" onClick={() => readNotif()}>Tandai semua dibaca</button></PageHeader>
      <Tabs tabs={['Notifikasi', 'Log Audit']} value={tab} onChange={setTab} />
      {tab === 'Notifikasi' ? <><Pills opts={['Semua', 'Investigasi', 'Persetujuan', 'Jaringan', 'Tim']} value={f} onChange={setF} />
        <div className="card flush" style={{ marginTop: 14 }}>{list.length === 0 ? <Empty title="Tidak ada notifikasi" text="Anda sudah mengikuti semua pembaruan." /> : list.map((n) => (
          <button key={n.id} onClick={() => { readNotif(n.id); nav(n.to) }} className="row" style={{ width: '100%', textAlign: 'left', border: 0, borderBottom: '1px solid var(--line)', background: n.read ? '#fff' : '#F4FBFA', padding: '14px 18px' }}>
            <span className={`badge ${n.read ? '' : 'b-teal'}`}>{n.type}</span><span className="grow">{n.text}</span><span className="sm faint">{dt(n.at)}</span></button>))}</div></>
        : <div className="card flush"><div className="tw"><table><thead><tr>{['Waktu', 'Pengguna', 'Aktivitas', 'Objek'].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{audit.map((a) => <tr key={a.id}><td>{dt(a.at)}</td><td>{a.who}</td><td>{a.action}</td><td>{a.obj}</td></tr>)}</tbody></table></div></div>}
    </>
  )
}

export function SettingsPage() {
  const { toast, lang, setLang, reset, settings, saveSettings, canEdit } = useApp()
  const [tab, setTab] = useState('Organisasi'), [f, setF] = useState(settings), [ask, setAsk] = useState(false)
  const savable = canEdit && (tab === 'Organisasi' || tab === 'Notifikasi')
  return (
    <>
      <PageHeader title="Pengaturan" sub="Profil organisasi, preferensi, dan data demo." />
      <Tabs tabs={['Organisasi', 'Profil', 'Notifikasi', 'Bahasa', 'Data']} value={tab} onChange={setTab} />
      <div className="card col" style={{ maxWidth: 640 }}>
        {tab === 'Organisasi' && <><Field label="Nama organisasi"><input disabled={!canEdit} value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} /></Field><Field label="Email organisasi"><input type="email" disabled={!canEdit} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field></>}
        {tab === 'Profil' && <><Field label="Nama"><input readOnly value={ME} /></Field><Field label="Email"><input readOnly value="andi.pratama@sentra-fm.example" /></Field><p className="sm muted">Akun demo tetap dan tidak dapat diubah.</p></>}
        {tab === 'Notifikasi' && ([['Investigasi', 'Pembaruan investigasi'], ['Persetujuan', 'Permintaan persetujuan'], ['Jaringan', 'Perubahan jaringan']] as const).map(([k, l]) => <label key={k} className="row"><input type="checkbox" disabled={!canEdit} style={{ width: 16, height: 16 }} checked={!f.mute.includes(k)} onChange={() => setF({ ...f, mute: f.mute.includes(k) ? f.mute.filter((x) => x !== k) : [...f.mute, k] })} />{l}</label>)}
        {tab === 'Bahasa' && <><Field label="Bahasa antarmuka"><select value={lang} onChange={(e) => setLang(e.target.value)}><option value="id">Bahasa Indonesia</option><option value="en">English</option></select></Field>{lang === 'en' && <Notice>Terjemahan bahasa Inggris belum tersedia pada prototipe ini; antarmuka tetap Bahasa Indonesia.</Notice>}</>}
        {tab === 'Data' && <><p className="muted">Semua perubahan disimpan di peramban ini saja. Reset mengembalikan data contoh dan menghapus perubahan Anda.</p><button className="btn dng" style={{ alignSelf: 'flex-start' }} onClick={() => setAsk(true)}>Reset data demo</button></>}
        {savable && <button className="btn pri" style={{ alignSelf: 'flex-start' }} disabled={!f.org.trim()} onClick={() => { saveSettings({ ...f, org: f.org.trim() }); toast('Pengaturan disimpan.') }}>Simpan</button>}
      </div>
      {ask && <Confirm danger title="Reset data demo?" text="Semua investigasi, hasil, dan pengaturan yang Anda ubah di peramban ini akan dihapus." yes="Reset" onNo={() => setAsk(false)} onYes={() => { reset(); setAsk(false) }} />}
    </>
  )
}

const TOPICS = [
  ['Memulai', 'Masuk, atur organisasi, tambahkan gedung, dan undang tim. Gunakan Reset data demo untuk memulai ulang skenario AS-0261.'],
  ['Membuat investigasi', 'Klik “Investigasi Baru”, isi lima langkah (informasi, masalah, jaringan, bukti awal, tinjau). Tanpa bukti awal, sistem menampilkan “bukti belum cukup”.'],
  ['Memahami peta jaringan', 'Garis biru solid = diketahui; putus-putus abu = belum terverifikasi; titik-titik abu = tidak diketahui; penanda biru = terverifikasi; sorotan amber = area dicurigai (hipotesis, bukan kebocoran terkonfirmasi).'],
  ['Memahami rekomendasi diagnostik', 'Nilai = perkiraan perolehan informasi − penalti upaya − penalti dampak operasional. Ini model ilustratif yang transparan, bukan rumus rekayasa tervalidasi.'],
  ['Mencatat hasil pemeriksaan', 'Pilih jenis, klasifikasi hasil, hipotesis terkait, dan kualitas data. Pemeriksaan yang memerlukan otorisasi baru dapat dicatat setelah rencananya disetujui supervisor. Hasil yang ditolak tetap tercatat, tetapi pengaruhnya pada hipotesis dibatalkan.'],
  ['Membuat laporan', 'Buka Laporan & Analitik → Buat Laporan, pilih kasus, tinjau pratinjau 13 bagian, lalu Unduh PDF (dialog cetak) atau ekspor data.'],
  ['Peran & hak akses', 'Teknisi mencatat hasil; Supervisor menyetujui; Maintenance Manager juga dapat menyetujui; Administrator mengelola pengguna; Viewer hanya melihat. Ganti peran demo di menu profil.'],
  ['Pengelolaan data', 'Seluruh data demo disimpan lokal di peramban dan bersifat fiktif. Tidak ada sensor atau infrastruktur nyata yang terhubung.'],
]
export function Help() {
  const [q, setQ] = useState('')
  const list = TOPICS.filter(([t, b]) => `${t} ${b}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <PageHeader title="Pusat Bantuan" sub="Panduan singkat penggunaan AlurSense." />
      <div style={{ marginBottom: 16 }}><SearchBox value={q} onChange={setQ} ph="Cari topik bantuan…" /></div>
      <div className="grid g2">{list.map(([t, b]) => <div key={t} className="card"><h3>{t}</h3><p className="muted" style={{ marginTop: 6 }}>{b}</p></div>)}</div>
      {!list.length && <Empty title="Topik tidak ditemukan" text="Coba kata kunci lain." />}
      <p className="sm faint" style={{ marginTop: 16 }}>AlurSense adalah prototipe pendukung keputusan; belum memiliki sertifikasi atau persetujuan otoritas rekayasa. Semua pemeriksaan fisik tetap menjadi tanggung jawab personel berkualifikasi.</p>
    </>
  )
}
