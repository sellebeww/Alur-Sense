// Uji asap lintas peramban terhadap hasil build: node scripts/smoke.mjs chromium|firefox|webkit
import playwright from 'playwright'
import { preview } from 'vite'

const name = process.argv[2] ?? 'chromium'
const PATHS = ['', 'dashboard', 'investigations', 'investigations/AS-0261', 'networks', 'diagnostic-library', 'examinations', 'reports', 'reports?case=AS-0261', 'buildings', 'team', 'notifications', 'settings', 'help']
const bad = []
const server = await preview({ preview: { port: 4319 }, logLevel: 'error' })
const browser = await playwright[name].launch({ executablePath: process.env.BROWSER_PATH })
try {
  for (const viewport of [{ width: 1366, height: 850 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport })
    // Font eksternal diblokir supaya hasil tidak bergantung pada jaringan.
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: 'text/css', body: '' }))
    page.on('pageerror', (e) => bad.push(`${viewport.width} ${page.url()}: ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && bad.push(`${viewport.width} ${page.url()}: ${m.text()}`))
    await page.goto('http://localhost:4319/#/login')
    await page.locator('form button[type=submit], form button.pri').first().click()
    await page.waitForURL(/dashboard/)
    for (const path of PATHS) {
      await page.goto('http://localhost:4319/#/' + path)
      await page.locator('h1').first().waitFor()
      await page.waitForTimeout(300)
      const r = await page.evaluate(() => ({ error: document.body.innerText.includes('Halaman tidak dapat ditampilkan'), overflow: document.documentElement.scrollWidth - innerWidth, brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).length }))
      if (r.error || r.overflow > 1 || r.brokenImages) bad.push(`${viewport.width} /${path}: ${JSON.stringify(r)}`)
    }
    // Laporan selebar area isi A4 tidak boleh terpotong, navigasi tidak ikut tercetak, dan animasi tidak membuat cetakan pudar.
    await page.goto('http://localhost:4319/#/reports?case=AS-0261')
    await page.locator('.rpt').waitFor()
    await page.emulateMedia({ media: 'print' })
    await page.setViewportSize({ width: 688, height: 1000 })
    const print = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth, nav: [...document.querySelectorAll('.side,.top,.bnav,.noprint')].filter((e) => e.offsetHeight).length, animations: document.getAnimations().filter((a) => a.effect.target.getClientRects().length).map((a) => a.animationName ?? a.transitionProperty) }))
    if (print.overflow > 1 || print.nav || print.animations.length) bad.push(`cetak: ${JSON.stringify(print)}`)
    if (process.env.PDF) await page.pdf({ path: process.env.PDF, format: 'A4', preferCSSPageSize: true })
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
console.log(`${name} ${browser.version()}: ${bad.length} masalah`)
bad.forEach((b) => console.error(b))
process.exit(bad.length ? 1 : 0)
