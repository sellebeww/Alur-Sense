import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, CheckCircle2, ClipboardList, Clock, Download, Network, ShieldCheck } from 'lucide-react'
import { CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../store.tsx'
import { DemoBanner, Empty, PageHeader, Pills, PriorityBadge, SearchBox, Select, StatusBadge, download, dt } from '../ui.tsx'
import { STATUSES, completeness, exDef, num, stats, type Inv } from '../data.ts'

/** Jumlah kasus dibuat dan diselesaikan per hari, dihitung mundur dari aktivitas terakhir pada data. */
const series = (inv: Inv[], days: number) => {
  const end = +new Date(inv.reduce((m, i) => (i.updated > m ? i.updated : m), '').slice(0, 10))
  return Array.from({ length: days }, (_, k) => {
    const d = new Date(end - (days - 1 - k) * 864e5).toISOString().slice(0, 10)
    return { d: `${+d.slice(8)}/${+d.slice(5, 7)}`, baru: inv.filter((i) => i.created.startsWith(d)).length, selesai: inv.filter((i) => i.status === 'Selesai' && i.updated.startsWith(d)).length }
  })
}
const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam' }
const COL = { Berjalan: '#5686B4', 'Menunggu Review': '#D69B38', Selesai: '#23866B', Ditunda: '#8E9CB1', Draft: '#CBD5E1' } as Record<string, string>

export default function Dashboard() {
  const { inv, net, buildings, audit, toast } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState(''), [st, setSt] = useState('Semua status'), [bd, setBd] = useState('Semua gedung'), [pr, setPr] = useState('Semua prioritas'), [chart, setChart] = useState('30 hari')
  const cnt = (s: string) => inv.filter((i) => i.status === s).length
  const rows = useMemo(() => inv.filter((i) => (st === 'Semua status' || i.status === st) && (bd === 'Semua gedung' || i.building === bd) && (pr === 'Semua prioritas' || i.priority === pr) && `${i.id} ${i.title} ${i.tech} ${i.zone}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 8), [inv, q, st, bd, pr])
  const pie = STATUSES.map((n) => ({ name: n, value: cnt(n) })).filter((p) => p.value)
  const data = useMemo(() => series(inv, parseInt(chart)), [inv, chart])
  const unmapped = net.filter((e) => e.status === 'unverified' || e.status === 'unknown').length
  const kpis = [
    { l: 'Investigasi Aktif', v: cnt('Berjalan'), s: 'Sedang diselidiki', i: ClipboardList, to: 'Berjalan' },
    { l: 'Menunggu Review', v: cnt('Menunggu Review'), s: 'Perlu perhatian supervisor', i: Clock, to: 'Menunggu Review' },
    { l: 'Investigasi Selesai', v: cnt('Selesai'), s: 'Kasus yang sudah ditutup', i: CheckCircle2, to: 'Selesai' },
    { l: 'Segmen Belum Terpetakan', v: unmapped, s: 'Segmen perlu verifikasi', i: Network, to: '/networks' },
    { l: 'Rata-rata Jumlah Pemeriksaan', v: num(stats(inv).avgExams), s: 'Per investigasi selesai', i: Activity, to: '/reports' },
    { l: 'Kelengkapan Dokumentasi', v: `${completeness(net)}%`, s: 'Jaringan Gedung Sentra Utama (bobot ilustratif)', i: ShieldCheck, to: '/networks' },
  ]
  const attention = inv.flatMap((i): { id: string; t: string; a: string }[] => {
    const plan = i.exams.find((e) => e.status === 'Menunggu Persetujuan'), res = i.exams.find((e) => e.review === 'Menunggu Review')
    return plan ? [{ id: i.id, t: `Rencana ${exDef(plan.type).name} menunggu persetujuan supervisor.`, a: 'Tinjau' }]
      : res ? [{ id: i.id, t: `Hasil ${exDef(res.type).name} menunggu review supervisor.`, a: 'Tinjau' }]
      : i.status === 'Draft' ? [{ id: i.id, t: `Draf "${i.title}" belum dilanjutkan.`, a: 'Lanjutkan' }] : []
  }).slice(0, 4)
  return (
    <>
      <PageHeader title={`Selamat ${greeting()}, Andi.`} sub="Berikut ringkasan investigasi pemeliharaan Anda.">
        <button className="btn" onClick={() => { download('alursense-ringkasan.json', 'application/json', JSON.stringify({ dibuat: new Date().toISOString(), catatan: 'Data demonstrasi fiktif', ringkasan: Object.fromEntries(kpis.map((k) => [k.l, k.v])) }, null, 2)); toast('Ringkasan diekspor.') }}><Download />Ekspor ringkasan</button>
      </PageHeader>
      <div style={{ marginBottom: 16 }}><DemoBanner text="Statistik di bawah dihitung dari data contoh fiktif, bukan dari kinerja produk yang terverifikasi." /></div>
      <div className="grid g6" style={{ marginBottom: 16 }}>
        {kpis.map((k) => (
          <button key={k.l} className="card kpi" onClick={() => nav(k.to.startsWith('/') ? k.to : `/investigations?status=${encodeURIComponent(k.to)}`)}>
            <span className="ic"><k.i /></span><span className="sm muted">{k.l}</span><b>{k.v}</b><span className="sm faint">{k.s}</span></button>))}
      </div>
      <div className="col" style={{ marginBottom: 16, gap: 16 }}>
        <div className="card flush">
          <div className="ch" style={{ padding: '16px 18px 0' }}><h3>Investigasi Terbaru</h3><button className="btn sm" onClick={() => nav('/investigations')}>Lihat semua</button></div>
          <div className="row wrap" style={{ padding: '0 18px 12px' }}><SearchBox value={q} onChange={setQ} ph="Cari kasus…" />
            <Select label="Filter status" value={st} onChange={setSt} opts={['Semua status', ...STATUSES]} /><Select label="Filter gedung" value={bd} onChange={setBd} opts={['Semua gedung', ...buildings.map((b) => b.name)]} /><Select label="Filter prioritas" value={pr} onChange={setPr} opts={['Semua prioritas', 'Rendah', 'Sedang', 'Tinggi']} /></div>
          {rows.length === 0 ? <Empty title="Tidak ada investigasi yang cocok" text="Ubah filter atau buat investigasi baru." /> :
            <div className="tw"><table><thead><tr>{['ID Kasus', 'Investigasi', 'Gedung · Zona', 'Teknisi', 'Prioritas', 'Status'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{rows.map((i) => <tr key={i.id} className="click" onClick={() => nav(`/investigations/${i.id}`)}>
                <td><Link className="lk" to={`/investigations/${i.id}`} onClick={(e) => e.stopPropagation()}>{i.id}</Link></td><td className="w">{i.title}</td><td className="w" style={{ minWidth: 150 }}>{i.building}<span className="sub">{i.zone}</span></td><td>{i.tech}</td><td><PriorityBadge p={i.priority} /></td><td><StatusBadge s={i.status} /></td></tr>)}</tbody></table></div>}
        </div>
      </div>
      <div className="grid g2 stack" style={{ marginBottom: 16 }}>
        <div className="card"><h3>Perlu Perhatian Anda</h3>
          <div className="col" style={{ gap: 12 }}>
            {attention.length === 0 && <p className="sm muted">Tidak ada yang menunggu tindakan.</p>}
            {attention.map(({ id, t, a }) => (
              <div key={id} className="row" style={{ alignItems: 'flex-start' }}><div className="grow"><b>{id}</b><p className="sm muted">{t}</p></div><button className="btn sm" onClick={() => nav(`/investigations/${id}`)}>{a}</button></div>))}
          </div></div>
        <div className="card"><h3>Aktivitas Terkini</h3>
          <div className="tl" style={{ marginTop: 12 }}>{audit.slice(0, 5).map((a) => <div key={a.id}><span className="sm"><b>{a.who}</b> · {a.action} ({a.obj})</span><br /><span className="xs">{dt(a.at)}</span></div>)}</div>
        </div>
      </div>
      <div className="grid g21">
        <div className="card"><div className="ch"><h3>Aktivitas Investigasi <span className="sm faint">(data contoh, sampai aktivitas terakhir)</span></h3><Pills opts={['7 hari', '30 hari', '90 hari']} value={chart} onChange={setChart} /></div>
          <div style={{ height: 250 }}><ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="#E0E8F2" vertical={false} /><XAxis dataKey="d" fontSize={11} tickLine={false} /><YAxis allowDecimals={false} fontSize={11} tickLine={false} axisLine={false} /><Tooltip /><Legend />
            <Line name="Baru" dataKey="baru" stroke="#5686B4" strokeWidth={2} dot={false} /><Line name="Selesai" dataKey="selesai" stroke="#23866B" strokeWidth={2} dot={false} strokeDasharray="5 4" /></LineChart></ResponsiveContainer></div></div>
        <div className="card"><h3>Distribusi Status</h3>
          <div style={{ height: 250 }}><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={2}>{pie.map((p) => <Cell key={p.name} fill={COL[p.name]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div></div>
      </div>
    </>
  )
}
