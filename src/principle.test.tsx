import { afterEach, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SEED_INV, SEED_NET, type Inv } from './data.ts'
import { Provider } from './store.tsx'
import DiagnosticPlan from './pages/DiagnosticPlan.tsx'
import Reports from './pages/Reports.tsx'
import Workspace from './pages/Workspace.tsx'

// Prinsip README: teks yang dilihat pengguna hanya boleh menyebut "terkonfirmasi" dalam bentuk penyangkalan.
const seed = SEED_INV[0]
const kuat: Inv = { ...seed, hyps: seed.hyps.map((h, i) => (i === 0 ? { ...h, support: 3 } : h)) }
const tanpaBukti: Inv = { ...seed, evidence: [], hyps: seed.hyps.map((h) => ({ ...h, support: 0 })) }

const text = (inv: Inv, path: string, role = 'Teknisi') => {
  const state = JSON.stringify({ inv: [inv], net: SEED_NET, netHist: [], users: [], buildings: [], notifs: [], audit: [] })
  vi.stubGlobal('localStorage', { getItem: (k: string) => (k === 'alursense-demo-v1' ? state : k === 'alursense-role' ? role : null) })
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}><Provider><Routes>
      <Route path="/plan" element={<DiagnosticPlan inv={inv} />} />
      <Route path="/investigations/:id" element={<Workspace />} />
      <Route path="/reports" element={<Reports />} />
    </Routes></Provider></MemoryRouter>,
  ).replace(/<[^>]+>/g, '\n')
}
afterEach(() => vi.unstubAllGlobals())

const PAGES = [['rencana diagnostik', '/plan'], ['ruang kerja', `/investigations/${seed.id}`], ['laporan', `/reports?case=${seed.id}`]]
const CASES = PAGES.flatMap(([page, path]) => [[page, 'dukungan kuat, jaringan belum terverifikasi', path, kuat], [page, 'tanpa bukti', path, tanpaBukti]] as [string, string, string, Inv][])

test.each(CASES)('%s, %s: lokasi tidak dinyatakan terkonfirmasi', (_page, _case, path, inv) => {
  const claims = text(inv, path).split(/[.\n]/).filter((s) => /terkonfirmasi/i.test(s))
  expect(claims.length).toBeGreaterThan(0)
  expect(claims.filter((s) => !/belum|tidak|bukan/i.test(s))).toEqual([])
})
test('tanpa bukti, rencana diagnostik tidak menampilkan rekomendasi', () => {
  expect(text(tanpaBukti, '/plan')).not.toContain('Langkah berikutnya yang direkomendasikan')
  expect(text(kuat, '/plan')).toContain('Langkah berikutnya yang direkomendasikan')
})
test('Viewer tidak ditawari aksi yang mengubah data', () => {
  const aksi = /Catat Hasil|Ubah Detail|Tugaskan Teknisi|Terima Rekomendasi|Tunda Pemeriksaan/
  for (const path of ['/plan', `/investigations/${seed.id}`]) {
    expect(text(kuat, path)).toMatch(aksi)
    expect(text(kuat, path, 'Viewer')).not.toMatch(aksi)
  }
})
test('laporan untuk kasus yang tidak ada menampilkan pemberitahuan, bukan error', () => {
  expect(text(seed, '/reports?case=AS-9999').replace(/\n/g, '')).toContain('Kasus AS-9999 tidak ditemukan')
})
