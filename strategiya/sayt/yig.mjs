// Domenga qo'yiladigan papkani yig'adi: node strategiya/sayt/yig.mjs <chiqish papkasi> [domen]
// O'yin ishlatadigan fayllarning o'zi olinadi (importlar bo'ylab; talab bilan yuklanadigan Sketchfab mashinalari bu o'yinda ishlatilmaydi, shuning uchun olinmaydi), game/ o'zgarmaydi
import { readFileSync as oqi, writeFileSync as yoz, mkdirSync, cpSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const MEN = dirname(fileURLToPath(import.meta.url)), ILDIZ = resolve(MEN, '../..'), CH = process.argv[2] && resolve(process.argv[2]), D = process.argv[3] || 'tashkentgates.uz'
if (!CH || existsSync(CH) && readdirSync(CH).length) { console.error('Bo‘sh yoki yangi chiqish papkasini yozing: node strategiya/sayt/yig.mjs <papka> [domen]'); process.exit(1) }
if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(D)) { console.error('Domen noto‘g‘ri: ' + D); process.exit(1) }
const JS = new Set(), boshqa = new Set(['strategiya/uslub.css', 'game/vendor/THREE-LICENSE.txt'])
const yur = f => { if (JS.has(f)) return; JS.add(f); const s = oqi(join(ILDIZ, f), 'utf8'), y = q => relative(ILDIZ, resolve(ILDIZ, dirname(f), q)); for (const m of s.matchAll(/(?:\bfrom\s*|\bimport\s*)["'](\.[^"']+)["']/g)) yur(y(m[1])); for (const m of s.matchAll(/new URL\(["'](\.[^"']+)["'],\s*import\.meta\.url/g)) if (existsSync(join(ILDIZ, y(m[1])))) boshqa.add(y(m[1])) }
yur('strategiya/oyin.js')
for (const f of [...JS, ...boshqa]) { mkdirSync(dirname(join(CH, f)), { recursive: true }); cpSync(join(ILDIZ, f), join(CH, f)) }
cpSync(join(MEN, 'shrift'), join(CH, 'shrift'), { recursive: true }); for (const f of ['belgi.svg', 'belgi-180.png', 'belgi-192.png', 'belgi-512.png', 'ulashish.jpg']) cpSync(join(MEN, f), join(CH, f))
const NOM = 'Tashkent Gates', GAP = 'O‘n ikki darvoza uchun jang. Toshkent ko‘chalarida qo‘rg‘on quring, qo‘shin to‘plang va shahar kalitlarini robotlardan qaytaring. Brauzerda, kompyuter va telefonda.'
let h = oqi(join(ILDIZ, 'strategiya/index.html'), 'utf8'); const al = (r, y) => { if (!h.match(r)) throw Error('index.html da topilmadi: ' + r); h = h.replace(r, () => y) }
al(/<meta name="claude:search"[^>]*>/, `<meta name="description" content="${GAP}">
<link rel="canonical" href="https://${D}/">
<meta name="theme-color" content="#0b1113">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NOM}"><meta property="og:title" content="${NOM}"><meta property="og:description" content="${GAP}"><meta property="og:url" content="https://${D}/"><meta property="og:image" content="https://${D}/ulashish.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="uz_UZ">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="belgi.svg" type="image/svg+xml"><link rel="icon" href="belgi-192.png" sizes="192x192"><link rel="apple-touch-icon" href="belgi-180.png"><link rel="manifest" href="sayt.webmanifest">`)
al(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="shrift/shrift.css">'); al('href="uslub.css"', 'href="strategiya/uslub.css"')
al('<script type="module" src="oyin.js">', [...JS].map(f => `<link rel="modulepreload" href="${f}">`).join('\n') + '\n<script type="module" src="strategiya/oyin.js">')
const W = (f, s) => yoz(join(CH, f), s); W('index.html', h)
W('sayt.webmanifest', JSON.stringify({ name: NOM, short_name: NOM, description: GAP, lang: 'uz', start_url: './', scope: './', display: 'fullscreen', background_color: '#0b1113', theme_color: '#0b1113', icons: [192, 512].map(n => ({ src: `belgi-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1))
W('404.html', `<!DOCTYPE html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sahifa topilmadi</title><link rel="stylesheet" href="/shrift/shrift.css"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;text-align:center;background:#0b1113;color:#e9e4d6;font:500 17px Rubik,sans-serif;padding:20px}h1{font:800 30px/1.2 Unbounded,sans-serif;margin:0}a{background:#e3a93a;color:#2a1c02;padding:16px;border-radius:4px;font-weight:700;text-decoration:none}</style><h1>Bu darvoza yopiq</h1><p>Bunday sahifa yo‘q.</p><a href="/">O‘yinga qaytish</a></html>`)
W('robots.txt', `User-agent: *\nAllow: /\nSitemap: https://${D}/sitemap.xml\n`); W('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://${D}/</loc></url></urlset>\n`)
// Kod har safar yangiligi so'raladi, shunda yangilanishdan keyin eski va yangi fayl aralashmaydi; o'zgarmas fayllar saqlanadi
W('_headers', `/*\n  Cache-Control: no-cache\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`)
W('.htaccess', `ErrorDocument 404 /404.html
AddType application/manifest+json .webmanifest
AddType font/woff2 .woff2
AddType image/webp .webp
AddType text/javascript .js
<IfModule mod_headers.c>
Header set Cache-Control "no-cache"
Header set X-Content-Type-Options "nosniff"
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/manifest+json image/svg+xml
</IfModule>
`)
console.log(`${D}: ${JS.size} modul, ${boshqa.size} boshqa fayl -> ${CH}`)
