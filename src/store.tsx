import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SEED_AUDIT, SEED_BUILDINGS, SEED_INV, SEED_NET, SEED_NETHIST, SEED_NOTIFS, SEED_SETTINGS, SEED_USERS, NOW, ROLES, TODAY, exDef, netOf, type Audit, type Building, type DocStatus, type Exam, type ExamId, type ImportFile, type Inv, type NetChange, type NetEl, type Notif, type Role, type Settings, type Template, type User } from './data.ts'
import { applyResult, rejectResult, type ResultInput } from './engine.ts'

interface S { inv: Inv[]; net: NetEl[]; netHist: NetChange[]; users: User[]; buildings: Building[]; notifs: Notif[]; audit: Audit[]; templates: Template[]; imports: ImportFile[]; settings: Settings }
const seed = (): S => structuredClone({ inv: SEED_INV, net: SEED_NET, netHist: SEED_NETHIST, users: SEED_USERS, buildings: SEED_BUILDINGS, notifs: SEED_NOTIFS, audit: SEED_AUDIT, templates: [], imports: [], settings: SEED_SETTINGS })
// Naikkan versi saat data contoh berubah, supaya peramban lama memuat data baru.
export const KEY = 'alursense-demo-v2'
// Data tersimpan dari versi lama dilengkapi dengan nilai awal; bentuk yang rusak diabaikan.
const load = (): S => {
  const d = seed()
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && Object.entries(d).every(([k, x]) => v[k] === undefined || Array.isArray(v[k]) === Array.isArray(x)) && v.inv?.length !== 0) return { ...d, ...v }
  } catch { /* penyimpanan tidak tersedia atau rusak */ }
  return d
}
const ls = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d } catch { return d } }

export interface Toast { id: number; msg: string; type: 'ok' | 'err' | 'info' }
export const ME = 'Andi Pratama'
export const APPROVERS: Role[] = ['Supervisor', 'Administrator', 'Maintenance Manager']

export function useStore() {
  const [s, setS] = useState<S>(load)
  const [authed, setAuthed] = useState(() => ls('alursense-auth', '') === '1')
  const [role, setRoleS] = useState<Role>(() => ROLES.find((r) => r === ls('alursense-role', '')) ?? 'Teknisi')
  const [lang, setLang] = useState(() => ls('alursense-lang', 'id'))
  const [toasts, setToasts] = useState<Toast[]>([])
  const tid = useRef(0)

  const toast = useCallback((msg: string, type: Toast['type'] = 'ok') => {
    const id = ++tid.current
    setToasts((t) => [...t, { id, msg, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { toast('Perubahan tidak dapat disimpan di peramban ini dan akan hilang saat halaman ditutup.', 'err') } }, [s, toast])
  const log = (a: S, action: string, obj: string, notif?: Omit<Notif, 'id' | 'at' | 'read'>): S => ({
    ...a, audit: [{ id: 'a' + (a.audit.length + 1) + Date.now(), who: ME, action, obj, at: NOW() }, ...a.audit],
    notifs: notif && !a.settings.mute.includes(notif.type) ? [{ ...notif, id: 'n' + Date.now(), at: NOW(), read: false }, ...a.notifs] : a.notifs,
  })
  const canApprove = APPROVERS.includes(role)
  const canEdit = role !== 'Viewer'

  const api = useMemo(() => {
    // Penjaga terakhir; tampilan juga menyembunyikan aksi yang tidak diizinkan. Sebelum login (pengaturan awal) peran belum berlaku.
    const edit = (f: (a: S) => S) => (canEdit || !authed ? setS(f) : toast('Peran Viewer hanya dapat melihat data.', 'err'))
    const approve = (f: (a: S) => S) => (canApprove ? setS(f) : toast('Hanya supervisor, manager, atau administrator yang dapat menyetujui.', 'err'))
    const onInv = (a: S, id: string, f: (i: Inv) => Inv): S => ({ ...a, inv: a.inv.map((i) => (i.id === id ? f(i) : i)) })
    return {
    toast,
    login: () => { setAuthed(true); try { localStorage.setItem('alursense-auth', '1') } catch { /* */ } },
    logout: () => { setAuthed(false); try { localStorage.removeItem('alursense-auth') } catch { /* */ } },
    setRole: (r: Role) => { setRoleS(r); try { localStorage.setItem('alursense-role', r) } catch { /* */ }; toast(`Peran demo: ${r}`, 'info') },
    setLang: (l: string) => { setLang(l); try { localStorage.setItem('alursense-lang', l) } catch { /* */ } },
    reset: () => { setS(seed()); toast('Data demo dikembalikan ke kondisi awal.', 'info') },
    updInv: (id: string, patch: Partial<Inv>, action = 'Memperbarui investigasi') => edit((a) => log({ ...a, inv: a.inv.map((i) => (i.id === id ? { ...i, ...patch, updated: NOW() } : i)) }, action, id)),
    addInv: (i: Inv) => edit((a) => log({ ...a, inv: [i, ...a.inv] }, i.status === 'Draft' ? 'Menyimpan draf investigasi' : 'Membuat investigasi', i.id, { type: 'Investigasi', text: `Investigasi ${i.id} ${i.status === 'Draft' ? 'disimpan sebagai draf' : 'dibuat'}.`, to: `/investigations/${i.id}` })),
    setNetStatus: (id: string, status: DocStatus, note?: string) => edit((a) => {
      const cur = a.net.find((e) => e.id === id)!
      if (cur.status === status && !note) return a
      const net = a.net.map((e) => (e.id === id ? { ...e, status, verified: status === 'verified' ? TODAY() : e.verified, notes: note ? [...e.notes, note] : e.notes } : e))
      const ch: NetChange = { id: 'c' + Date.now(), el: id, who: ME, what: note && cur.status === status ? 'Catatan ditambahkan' : 'Status dokumentasi', prev: cur.status, next: status, date: TODAY() }
      return log({ ...a, net, netHist: [ch, ...a.netHist] }, 'Memperbarui dokumentasi jaringan', id, { type: 'Jaringan', text: `Dokumentasi ${id} diperbarui.`, to: '/networks' })
    }),
    planExam: (invId: string, type: ExamId, tech: string, needsApproval: boolean) => {
      const def = exDef(type)
      const waits = def.auth || needsApproval
      const ex: Exam = { id: `EX-P${Date.now().toString().slice(-5)}`, inv: invId, type, tech, date: TODAY(), element: '', status: waits ? 'Menunggu Persetujuan' : 'Direncanakan', review: 'Belum', sim: true }
      edit((a) => log({ ...a, inv: a.inv.map((i) => (i.id === invId ? { ...i, exams: [...i.exams, ex], updated: NOW(), decisions: [...i.decisions, { at: NOW(), who: ME, text: `Menerima rekomendasi: ${def.name}${waits ? ' (menunggu persetujuan supervisor)' : ''}.` }] } : i)) }, 'Merencanakan pemeriksaan', `${invId} · ${def.name}`, waits ? { type: 'Persetujuan', text: `Persetujuan supervisor diperlukan untuk ${invId} (${def.name}).`, to: `/investigations/${invId}` } : undefined))
    },
    approveExam: (invId: string, exId: string) => approve((a) => log({ ...a, inv: a.inv.map((i) => (i.id === invId ? { ...i, exams: i.exams.map((e) => (e.id === exId ? { ...e, status: 'Disetujui' as const } : e)), updated: NOW() } : i)) }, 'Menyetujui rencana pemeriksaan', `${invId} · ${exId}`)),
    decide: (invId: string, text: string, notify = false) => edit((a) => log(onInv(a, invId, (i) => ({ ...i, decisions: [...i.decisions, { at: NOW(), who: ME, text }], updated: NOW() })), text, invId, notify ? { type: 'Persetujuan', text: `${invId}: ${text}`, to: `/investigations/${invId}` } : undefined)),
    reviewExam: (invId: string, exId: string, ok: boolean) => approve((a) => log(onInv(a, invId, (i) => (ok ? { ...i, exams: i.exams.map((e) => (e.id === exId ? { ...e, review: 'Disetujui' as const } : e)), updated: NOW() } : rejectResult(i, exId, ME))), ok ? 'Menyetujui hasil pemeriksaan' : 'Menolak hasil pemeriksaan', `${invId} · ${exId}`)),
    // Draf dari sebuah rencana mempertahankan status rencananya, supaya persetujuan yang sudah ada tidak hilang.
    saveDraftExam: (invId: string, { planId, date, ...r }: ResultInput) => edit((a) => onInv(a, invId, (i) => {
      const old = i.exams.find((e) => e.id === planId)
      const ex: Exam = { ...r, date, id: old?.id ?? `EX-D${Date.now().toString().slice(-5)}`, inv: invId, status: old?.status ?? (exDef(r.type).auth ? 'Menunggu Persetujuan' : 'Draft'), review: 'Belum', sim: true }
      return { ...i, exams: old ? i.exams.map((e) => (e.id === ex.id ? ex : e)) : [...i.exams, ex] }
    })),
    // Melempar Error bila otorisasi kurang; pemanggil menampilkan pesan.
    recordResult: (invId: string, r: ResultInput, verifyDoc: boolean) => {
      const inv = s.inv.find((i) => i.id === invId)!
      if (exDef(r.type).auth && inv.exams.find((e) => e.id === r.planId)?.status !== 'Disetujui') throw new Error('Otorisasi diperlukan: rencana pemeriksaan ini harus disetujui supervisor sebelum hasilnya dapat dicatat. Simpan sebagai draf untuk meminta persetujuan.')
      const next = applyResult(inv, r, netOf(inv.building, s.net), ME) // dapat melempar
      edit((a) => {
        let net = a.net, netHist = a.netHist
        const target = verifyDoc ? net.find((e) => e.id === r.element) : undefined
        if (target && target.status !== 'verified') {
          net = net.map((e) => (e.id === target.id ? { ...e, status: 'verified' as const, verified: r.date, source: 'Tinjauan dokumentasi ' + r.date } : e))
          netHist = [{ id: 'c' + Date.now(), el: target.id, who: ME, what: 'Diverifikasi lewat hasil pemeriksaan', prev: target.status, next: 'verified', date: r.date }, ...netHist]
        }
        return log({ ...a, net, netHist, inv: a.inv.map((i) => (i.id === invId ? next : i)) }, 'Mencatat hasil pemeriksaan', `${invId} · ${exDef(r.type).name}`, { type: 'Investigasi', text: `Hasil pemeriksaan baru dikirim untuk ${invId}. Rekomendasi diperbarui.`, to: `/investigations/${invId}` })
      })
    },
    addUser: (u: User) => edit((a) => log({ ...a, users: [...a.users, u] }, 'Mengundang pengguna', u.email)),
    updUser: (id: string, p: Partial<User>) => edit((a) => log({ ...a, users: a.users.map((u) => (u.id === id ? { ...u, ...p } : u)) }, 'Memperbarui pengguna', a.users.find((u) => u.id === id)?.name ?? id)),
    addBuilding: (b: Building) => edit((a) => log({ ...a, buildings: [...a.buildings, b] }, 'Menambah gedung', b.name)),
    readNotif: (id?: string) => setS((a) => ({ ...a, notifs: a.notifs.map((n) => (!id || n.id === id ? { ...n, read: true } : n)) })),
    addTemplate: (t: Template) => edit((a) => log({ ...a, templates: [...a.templates, t] }, 'Membuat templat pemeriksaan', t.name)),
    addImports: (names: string[]) => edit((a) => ({ ...a, imports: [...a.imports, ...names.map((name, k) => ({ id: `f${Date.now()}-${k}`, name, status: 'Menunggu' as const }))] })),
    reviewImport: (f: ImportFile, ok: boolean) => approve((a) => log({ ...a, imports: a.imports.map((x) => (x.id === f.id ? { ...x, status: ok ? ('Disetujui' as const) : ('Ditolak' as const) } : x)) }, ok ? 'Menyetujui berkas referensi' : 'Menolak berkas referensi', f.name)),
    saveSettings: (p: Partial<Settings>) => edit((a) => ({ ...a, settings: { ...a.settings, ...p } })),
  } }, [s, toast, canEdit, canApprove, authed])

  return { ...s, authed, role, lang, toasts, canApprove, canEdit, dismiss: (id: number) => setToasts((t) => t.filter((x) => x.id !== id)), ...api }
}
type Store = ReturnType<typeof useStore>
const Ctx = createContext<Store>(null!)
export const Provider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>
export const useApp = () => useContext(Ctx)
