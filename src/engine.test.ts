import { describe, expect, test } from 'vitest'
import { EXAMS, SEED_INV, SEED_NET, SUPPORT, baseInv, completeness, csvRow, fmt, netOf, stats, type Classification, type DocStatus, type Exam, type ExamId, type Hyp, type Inv, type NetEl } from './data.ts'
import { applyResult, isContradictory, recommend, rejectResult, spatialU, supportLabel, type ResultInput } from './engine.ts'

const inv = SEED_INV[0] // AS-0261: H-A dukungan 2, H-B dan H-C dukungan 1
const MENDUKUNG = 'Mendukung hipotesis', MELEMAHKAN = 'Melemahkan hipotesis'
const CLASSES: Classification[] = [MENDUKUNG, MELEMAHKAN, 'Tidak meyakinkan', 'Tidak ada temuan signifikan', 'Perlu review lanjutan']

const result = (p: Partial<ResultInput> = {}): ResultInput => ({ type: 'meter', cls: MENDUKUNG, target: 'H-A', quality: 'Baik', summary: 'Pola intermiten', support: '', against: '', element: 'M-01', procedure: 'Ya', tech: 'Andi', date: '2026-11-09', ...p })
const record = (from: Inv, ...rs: Partial<ResultInput>[]) => rs.reduce<Inv>((i, r) => applyResult(i, result(r), SEED_NET, 'Andi'), from)
const support = (i: Inv, id: string) => i.hyps.find((h) => h.id === id)!.support
const hyps = (...s: Hyp['support'][]): Hyp[] => s.map((n, i) => ({ id: `H-${i}`, title: `Hipotesis ${i}`, support: n, elements: [], supporting: [], against: [], missing: [] }))
const exam = (cls: Classification, target?: string, status: Exam['status'] = 'Selesai'): Exam => ({ id: `X-${cls}-${target}`, inv: 'T', type: 'visual', tech: 'A', date: '2026-11-09', element: 'ZB1', status, review: 'Belum', cls, target })
const netWith = (status: DocStatus): NetEl[] => SEED_NET.map((e) => ({ ...e, status }))

describe('peringkat rekomendasi', () => {
  test('urutan awal AS-0261: meter, akustik, dokumentasi', () => {
    expect(recommend(inv, SEED_NET).recs.slice(0, 3).map((r) => r.def.id)).toEqual(['meter', 'acoustic', 'docs'])
  })
  test('pemeriksaan yang tidak tersedia tidak diberi peringkat', () => {
    expect(recommend(inv, SEED_NET).recs.find((r) => r.def.id === 'sensor')!.rank).toBe(0)
  })
  test('nilai = perolehan informasi - penalti upaya - penalti dampak, sesuai README', () => {
    // meter: 9 x 0,9 (waktu) + 1 x 2/3 (lokasi) = 8,77; upaya 1 x 1,5; dampak 0
    expect(recommend(inv, SEED_NET).recs[0]).toMatchObject({ gain: 8.8, effortPen: 1.5, impactPen: 0, value: 7.3 })
  })
  test('pemeriksaan yang sudah dilakukan turun peringkat dan alasannya dijelaskan', () => {
    const recs = recommend(record(inv, {}), SEED_NET).recs
    expect(recs[0].def.id).not.toBe('meter')
    expect(recs.find((r) => r.def.id === 'meter')!.reason).toContain('sudah dilakukan 1×')
  })
  test('pemeriksaan terkendali selalu mencantumkan prasyarat otorisasi', () => {
    expect(recommend(inv, SEED_NET).recs.find((r) => r.def.id === 'controlled')!.prerequisites.join()).toContain('Otorisasi supervisor')
  })
})

describe('ketidakpastian lokasi', () => {
  test.each<[string, Hyp[], number]>([
    ['tanpa hipotesis', [], 1],
    ['semua tanpa dukungan', hyps(0, 0, 0), 1],
    ['dua hipotesis sama kuat', hyps(3, 3), 1],
    ['unggul satu tingkat', hyps(1, 2), 2 / 3],
    ['unggul mutlak tetap menyisakan ketidakpastian', hyps(3, 0), 0.1],
  ])('%s', (_, h, expected) => expect(spatialU(h)).toBeCloseTo(expected))
})

describe('bukti bertentangan', () => {
  test.each<[string, Exam[], boolean]>([
    ['tanpa pemeriksaan', [], false],
    ['satu hipotesis didukung', [exam(MENDUKUNG, 'A')], false],
    ['dua hipotesis berbeda didukung', [exam(MENDUKUNG, 'A'), exam(MENDUKUNG, 'B')], true],
    ['hipotesis yang sama didukung dan dilemahkan', [exam(MENDUKUNG, 'A'), exam(MELEMAHKAN, 'A')], true],
    ['satu didukung, yang lain dilemahkan', [exam(MENDUKUNG, 'A'), exam(MELEMAHKAN, 'B')], false],
    ['hasil yang masih draf diabaikan', [exam(MENDUKUNG, 'A'), exam(MELEMAHKAN, 'A', 'Draft')], false],
    ['hasil tanpa hipotesis terkait diabaikan', [exam(MENDUKUNG, 'A'), exam(MENDUKUNG)], false],
  ])('%s', (_, exams, expected) => expect(isContradictory({ ...inv, exams })).toBe(expected))

  test.each<[string, Partial<ResultInput>[]]>([
    ['hipotesis lain ikut didukung', [{}, { type: 'docs', target: 'H-B' }]],
    ['hipotesis yang sama sempat dilemahkan', [{}, { type: 'visual', cls: MELEMAHKAN }, { type: 'acoustic' }]],
  ])('dukungan tingkat 3 tidak dilaporkan kuat saat %s', (_, rs) => {
    const next = record(inv, ...rs)
    expect(support(next, 'H-A')).toBe(3)
    expect(recommend(next, SEED_NET)).toMatchObject({ contradictory: true, strong: undefined })
  })
  test('dukungan tingkat 3 tanpa pertentangan dilaporkan kuat', () => {
    expect(recommend(record(inv, {}), SEED_NET)).toMatchObject({ contradictory: false, strong: { id: 'H-A' } })
  })
})

describe('tanpa bukti', () => {
  test.each([[0, true], [2, true], [3, false]])('%i entri bukti: bukti belum cukup = %s', (n, expected) => {
    expect(recommend({ ...inv, evidence: inv.evidence.slice(0, n) }, SEED_NET).insufficient).toBe(expected)
  })
  test('investigasi kosong tidak punya hipotesis kuat dan tidak error', () => {
    const st = recommend(baseInv({ id: 'T', title: 'T', evidence: [], hyps: [] }), SEED_NET)
    expect(st).toMatchObject({ insufficient: true, contradictory: false, strong: undefined })
    expect(st.unc.spatial).toBe(1)
  })
})

describe('jaringan belum terverifikasi', () => {
  test.each<[DocStatus, number, boolean]>([['verified', 100, false], ['known', 62, true], ['unverified', 30, true], ['unknown', 0, true]])('semua elemen %s: kelengkapan %i%%, belum lengkap = %s', (status, comp, incomplete) => {
    expect(completeness(netWith(status))).toBe(comp)
    expect(recommend(inv, netWith(status)).incomplete).toBe(incomplete)
  })
  test.each<DocStatus>(['unverified', 'unknown'])('satu elemen hipotesis terdepan %s cukup untuk menandai belum lengkap', (status) => {
    const net = netWith('verified').map((e) => (e.id === 'P-04' ? { ...e, status } : e))
    expect(completeness(net)).toBeGreaterThanOrEqual(75)
    expect(recommend(inv, net).incomplete).toBe(true)
  })
  test('dukungan kuat tidak menghapus tanda jaringan belum lengkap', () => {
    expect(recommend(record(inv, {}), SEED_NET)).toMatchObject({ strong: { id: 'H-A' }, incomplete: true })
  })
})

describe('mencatat hasil pemeriksaan', () => {
  test.each<[Classification, string, number]>([
    [MENDUKUNG, 'Baik', 3], [MENDUKUNG, 'Cukup', 3], [MENDUKUNG, 'Rendah', 2],
    [MELEMAHKAN, 'Baik', 1], [MELEMAHKAN, 'Rendah', 2],
    ['Tidak meyakinkan', 'Baik', 2], ['Tidak ada temuan signifikan', 'Baik', 2], ['Perlu review lanjutan', 'Baik', 2],
  ])('%s, kualitas %s: dukungan 2 menjadi %i', (cls, quality, expected) => {
    const next = record(inv, { cls, quality })
    expect(support(next, 'H-A')).toBe(expected)
    expect([support(next, 'H-B'), support(next, 'H-C')]).toEqual([1, 1])
  })
  test('dukungan dibatasi pada rentang 0 sampai 3', () => {
    const many = (cls: Classification) => record(inv, ...Array.from({ length: 5 }, () => ({ cls })))
    expect(support(many(MENDUKUNG), 'H-A')).toBe(3)
    expect(support(many(MELEMAHKAN), 'H-A')).toBe(0)
  })
  test('bukti, linimasa, dan riwayat rekomendasi bertambah tanpa mengubah data asal', () => {
    const before = structuredClone(inv)
    const next = record(inv, { against: 'Resolusi harian' })
    expect(next.evidence.at(-1)).toMatchObject({ kind: 'support', for: 'H-A', text: 'Pola intermiten Bertentangan: Resolusi harian.' })
    expect(next.timeline).toHaveLength(inv.timeline.length + 1)
    expect(next.recHistory).toMatchObject([{ top: 'meter' }])
    expect(inv).toEqual(before)
  })
  test('hasil baru selalu menunggu review manusia', () => {
    expect(record(inv, {}).exams.at(-1)!.review).toBe('Menunggu Review')
  })
  test.each(['Perlu review', 'Tidak berlaku'])('pemeriksaan terkendali ditolak bila prosedur "%s"', (procedure) => {
    expect(() => record(inv, { type: 'controlled', procedure })).toThrow(/Otorisasi/)
  })
})

describe('prinsip README: tidak pernah "terkonfirmasi" tanpa bukti', () => {
  test('tingkat dukungan tertinggi tetap "Dukungan kuat"', () => {
    expect(supportLabel(3)).toBe('Dukungan kuat')
    expect(SUPPORT.join()).not.toMatch(/terkonfirmasi/i)
  })
  test.each<ExamId>(EXAMS.map((e) => e.id))('hasil %s tidak pernah menutup investigasi atau mengisi kesimpulan', (type) => {
    for (const cls of CLASSES) for (const quality of ['Baik', 'Cukup', 'Rendah']) {
      const next = record(inv, { type, cls, quality }, { type, cls, quality })
      expect(next.status).toBe('Berjalan')
      expect(next.outcome).toBeUndefined()
      expect(JSON.stringify(recommend(next, SEED_NET).recs)).not.toMatch(/terkonfirmasi/i)
    }
  })
})

describe('menolak hasil pemeriksaan', () => {
  const last = (i: Inv) => i.exams.at(-1)!.id
  const sorted = (i: Inv) => i.hyps.map((h) => ({ ...h, missing: [...h.missing].sort() }))
  test.each<[Classification, string]>([[MENDUKUNG, 'Baik'], [MELEMAHKAN, 'Baik'], [MENDUKUNG, 'Rendah'], ['Tidak meyakinkan', 'Baik']])('%s (%s): hipotesis dan ketidakpastian kembali seperti semula', (cls, quality) => {
    const next = record(inv, { cls, quality })
    const back = rejectResult(next, last(next), 'Rina')
    expect(sorted(back)).toEqual(sorted(inv))
    expect(back.tempUnc).toBeCloseTo(inv.tempUnc)
    expect(recommend(back, SEED_NET).recs.map((r) => r.value)).toEqual(recommend(inv, SEED_NET).recs.map((r) => r.value))
  })
  test('bukti tetap tersimpan dengan tanda ditolak dan data asal tidak berubah', () => {
    const next = record(inv, {}), before = structuredClone(next)
    const back = rejectResult(next, last(next), 'Rina')
    expect(back.evidence.at(-1)).toMatchObject({ rejected: true, kind: 'neutral' })
    expect(back.exams.at(-1)!.review).toBe('Ditolak')
    expect(next).toEqual(before)
    expect(rejectResult(back, last(back), 'Rina')).toBe(back)
  })
  test('dua hasil mendukung di batas atas: menolak salah satu tidak menghapus pengaruh yang lain', () => {
    const next = record(inv, {}, { type: 'acoustic' }) // 2 -> 3 -> tetap 3
    const satu = rejectResult(next, next.exams[0].id, 'Rina')
    expect(support(satu, 'H-A')).toBe(3)
    expect(support(rejectResult(satu, next.exams[1].id, 'Rina'), 'H-A')).toBe(2)
  })
  test('hasil yang ditolak tidak lagi dihitung bertentangan', () => {
    const next = record(inv, {}, { type: 'visual', cls: MELEMAHKAN })
    expect(isContradictory(next)).toBe(true)
    expect(isContradictory(rejectResult(next, last(next), 'Rina'))).toBe(false)
  })
})

describe('data', () => {
  test('gedung tanpa diagram tidak meminjam jaringan gedung lain', () => {
    expect(netOf('Gedung Arunika', SEED_NET)).toEqual([])
    expect(completeness([])).toBe(0)
    expect(SEED_INV.filter((i) => i.building !== 'Gedung Sentra Utama').flatMap((i) => i.hyps.flatMap((h) => h.elements))).toEqual([])
  })
  test('statistik dihitung dari kasus selesai', () => {
    const e = { ...exam('Tidak meyakinkan'), type: 'meter' as const }
    const i = baseInv({ id: 'T', title: 'T', status: 'Selesai', created: '2026-10-01', updated: '2026-10-05T10:00', exams: [e, e, { ...e, type: 'docs' }] })
    expect(stats([i, inv])).toEqual({ avgExams: 3, avgDays: 4, repeats: 1 })
    expect(stats([])).toEqual({ avgExams: 0, avgDays: 0, repeats: 0 })
  })
  test('kasus contoh tidak selesai sebelum dibuat', () => {
    expect(SEED_INV.filter((i) => i.updated.slice(0, 10) < i.created)).toEqual([])
  })
  test('CSV meng-escape kutip dan menetralkan formula', () => {
    expect(csvRow(['a "b"', '=1+1', 'x,y'])).toBe(`"a ""b""","'=1+1","x,y"`)
  })
  test('tanggal tanpa jam tidak bergeser hari', () => {
    expect(fmt('2026-11-09')).toContain('09')
  })
})
