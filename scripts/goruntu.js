#!/usr/bin/env node
// Bir HTML sayfasının tam ölçülü resmini çeker (bilgisayardaki Chrome ya da Edge ile, görünmeden).
// Mağaza ekran görüntüleri, uygulama ikonu ve Play öne çıkan görseli bununla üretilir.
//
//   node goruntu.js <sayfa.html ya da adres> <çıktı.png> --boyut <ad | GENxYÜK> [--olcek 3] [--bekle 2500]
//
// Hazır boyutlar (piksel):
//   iphone-dikey   1320x2868   iphone-yatay   2868x1320   (App Store 6,9")
//   ipad-dikey     2064x2752   ipad-yatay     2752x2064   (App Store 13"; yalnızca iPad destekleniyorsa)
//   android-dikey  1080x1920   android-yatay  1920x1080   (Google Play telefon)
//   ikon           1024x1024   play-ikon      512x512     play-kapak   1024x500
// Sayfaya sorgu eklenebilir: "game/index.html?demo=1&ekran=harita"
// Çıktı saydamlık (alfa) içermez: App Store saydam ikon kabul etmez.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const SIZES = {
  'iphone-dikey': [1320, 2868, 3], 'iphone-yatay': [2868, 1320, 3], 'ipad-dikey': [2064, 2752, 2], 'ipad-yatay': [2752, 2064, 2],
  'android-dikey': [1080, 1920, 3], 'android-yatay': [1920, 1080, 3], 'ikon': [1024, 1024, 1], 'play-ikon': [512, 512, 1], 'play-kapak': [1024, 500, 1],
};
const [page, out] = process.argv.slice(2);
const opt = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const sizeArg = opt('boyut');
if (!page || !out || !sizeArg) { console.error('Kullanım: node goruntu.js <sayfa.html> <çıktı.png> --boyut <' + Object.keys(SIZES).join('|') + '|GENxYÜK> [--olcek N] [--bekle ms]'); process.exit(1); }
let [W, H, scale] = SIZES[sizeArg] || (/^\d+x\d+$/.test(sizeArg) ? sizeArg.split('x').map(Number).concat(1) : []);
if (!W) { console.error('Bilinmeyen boyut: ' + sizeArg); process.exit(1); }
if (opt('olcek')) scale = +opt('olcek');
if (W % scale || H % scale) { console.error(`${W}x${H} ölçüsü ${scale} katına bölünmüyor; --olcek 1 dene.`); process.exit(1); }

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  (process.env.LOCALAPPDATA || '') + '/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
].filter(Boolean);
const browser = candidates.find(p => fs.existsSync(p));
if (!browser) { console.error('Chrome ya da Edge bulunamadı. Yolunu CHROME_PATH ortam değişkeniyle ver.'); process.exit(1); }

// Sorgu kısmı (?demo=1…) dosya yolundan ayrılır
let url = page;
if (!/^https?:|^file:/.test(page)) { const q = page.indexOf('?'), file = q < 0 ? page : page.slice(0, q); if (!fs.existsSync(file)) { console.error('Sayfa bulunamadı: ' + file); process.exit(1); } url = pathToFileURL(path.resolve(file)).href + (q < 0 ? '' : page.slice(q)); }
const outAbs = path.resolve(out); fs.mkdirSync(path.dirname(outAbs), { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'goruntu-'));
// Tarayıcı penceresi belli bir genişliğin altına inmez (telefon genişliği ondan dardır); o yüzden sayfa tam ölçülü bir
// çerçevenin içinde açılır, pencere gerekirse daha geniş tutulur ve fazlası resimden kırpılır.
const cw = W / scale, ch = H / scale, winW = Math.max(cw, 600), winH = Math.max(ch, 400);
const wrap = path.join(profile, 'cerceve.html');
fs.writeFileSync(wrap, '<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#fff;overflow:hidden}iframe{display:block;border:0;width:' + cw + 'px;height:' + ch + 'px}</style><iframe src="' + url.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"></iframe>');
const r = spawnSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--mute-audio', '--allow-file-access-from-files', '--user-data-dir=' + profile,
  '--window-size=' + winW + ',' + winH, '--force-device-scale-factor=' + scale, '--virtual-time-budget=' + (opt('bekle') || 2500),
  '--screenshot=' + outAbs, pathToFileURL(wrap).href], { stdio: 'ignore', timeout: 90000 });
try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* tarayıcı hâlâ kapanıyor olabilir */ }
if (!fs.existsSync(outAbs)) { console.error('Resim oluşmadı (tarayıcı çıkış kodu ' + r.status + ').'); process.exit(1); }

// PNG'yi çöz, istenen ölçüye kırp, saydamlığı at, yeniden yaz
function crc(buf) { let c = ~0; for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); }
const png = fs.readFileSync(outAbs);
let pw = 0, ph = 0, depth = 0, ctype = 0; const idat = [];
for (let p = 8; p < png.length;) { const len = png.readUInt32BE(p), type = png.toString('latin1', p + 4, p + 8), data = png.subarray(p + 8, p + 8 + len); if (type === 'IHDR') { pw = data.readUInt32BE(0); ph = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; } if (type === 'IDAT') idat.push(data); p += 12 + len; }
if (depth !== 8 || (ctype !== 6 && ctype !== 2)) { console.error('Beklenmeyen PNG türü (derinlik ' + depth + ', renk tipi ' + ctype + ').'); process.exit(1); }
if (pw < W || ph < H) { console.error('Resim ' + pw + 'x' + ph + ' çıktı, en az ' + W + 'x' + H + ' bekleniyordu. --olcek değerini değiştirip dene.'); process.exit(1); }
const w = W, h = H, bpp = ctype === 6 ? 4 : 3, stride = pw * bpp, raw = zlib.inflateSync(Buffer.concat(idat)), rgb = Buffer.alloc(h * (1 + w * 3));
let prev = Buffer.alloc(stride);
for (let y = 0; y < h; y++) {
  const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
  for (let x = 0; x < stride; x++) {
    const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
    if (f === 1) line[x] = (line[x] + a) & 255; else if (f === 2) line[x] = (line[x] + b) & 255; else if (f === 3) line[x] = (line[x] + ((a + b) >> 1)) & 255;
    else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); line[x] = (line[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
  }
  const o = y * (1 + w * 3); rgb[o] = 0;
  // saydam yerler beyaz zemin üstüne oturtulur
  for (let x = 0; x < w; x++) { const al = bpp === 4 ? line[x * 4 + 3] / 255 : 1; for (let k = 0; k < 3; k++) rgb[o + 1 + x * 3 + k] = Math.round(line[x * bpp + k] * al + 255 * (1 - al)); }
  prev = line;
}
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync(outAbs, Buffer.concat([png.subarray(0, 8), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(rgb, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log(`${outAbs}  ${w}x${h}  ${Math.round(fs.statSync(outAbs).size / 1024)} KB`);
