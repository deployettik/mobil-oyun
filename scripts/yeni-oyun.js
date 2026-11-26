#!/usr/bin/env node
// Yeni bir telefon oyunu projesi kurar: güncel Expo iskeleti + gerekli paketler + skill'in şablon dosyaları.
//
//   node yeni-oyun.js --klasor <yol> --ad "Oyun Adı" --kimlik com.yayinci.oyunadi [--yon portrait|landscape] [--renk #16202b] [--yayinci "Ad"]
//
// --kimlik mağazadaki kalıcı kimliktir (bundle id / paket adı): ilk gönderimden sonra değiştirilemez.
// Paket sürümlerini elle yazmaz; "expo install" o günkü Expo sürümüyle uyumlu olanları seçer.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const dir = arg('klasor'), name = arg('ad'), id = arg('kimlik');
const orient = arg('yon') || 'portrait', bg = arg('renk') || '#16202b', publisher = arg('yayinci') || 'YAYINCI';
if (!dir || !name || !id) { console.error('Kullanım: node yeni-oyun.js --klasor <yol> --ad "Oyun Adı" --kimlik com.yayinci.oyunadi [--yon portrait|landscape] [--renk #16202b] [--yayinci "Ad"]'); process.exit(1); }
if (!/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(id)) { console.error('Kimlik "com.yayinci.oyunadi" biçiminde olmalı: küçük harf ve rakam, en az üç parça, parçalar harfle başlar (tire ve alt çizgi yok).'); process.exit(1); }
if (!['portrait', 'landscape'].includes(orient)) { console.error('--yon portrait ya da landscape olmalı.'); process.exit(1); }
if (!/^#[0-9a-fA-F]{6}$/.test(bg)) { console.error('--renk #rrggbb biçiminde olmalı.'); process.exit(1); }
const target = path.resolve(dir);
if (fs.existsSync(target) && fs.readdirSync(target).length) { console.error('Klasör boş değil: ' + target); process.exit(1); }

const TR = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
const slug = name.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => TR[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'oyun';
const sh = (cmd, cwd) => { console.log('\n> ' + cmd); const r = spawnSync(cmd, { cwd, stdio: 'inherit', shell: true }); if (r.status !== 0) { console.error('\nKomut başarısız oldu: ' + cmd); process.exit(r.status || 1); } };

// 1. Güncel Expo iskeleti
fs.mkdirSync(path.dirname(target), { recursive: true });
sh(`npx --yes create-expo-app@latest "${path.basename(target)}" --template blank --yes`, path.dirname(target));

// 2. Kabuğun kullandığı paketler
sh('npx expo install react-native-webview @react-native-async-storage/async-storage expo-haptics expo-store-review expo-notifications expo-splash-screen expo-status-bar react-native-safe-area-context react-native-google-mobile-ads expo-iap', target);

// 3. Şablon dosyaları
const tpl = path.join(__dirname, '..', 'assets', 'sablon');
const today = new Date();
const fill = s => s.replace(/__AD__/g, name).replace(/__SLUG__/g, slug).replace(/__KIMLIK__/g, id).replace(/__YON__/g, orient).replace(/__BG__/g, bg)
  .replace(/__YAYINCI__/g, publisher).replace(/__YIL__/g, String(today.getFullYear())).replace(/__TARIH__/g, today.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }));
(function copy(from, to) {
  for (const f of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, f.name), b = path.join(to, f.name);
    if (f.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copy(a, b); }
    else fs.writeFileSync(b, fill(fs.readFileSync(a, 'utf8')));
  }
})(tpl, target);

// app.json: iskeletin ürettiğinden yalnızca resim yolları alınır (dosya adları Expo sürümüne göre değişebilir)
const made = JSON.parse(fs.readFileSync(path.join(target, 'app.json'), 'utf8'));
const has = f => fs.existsSync(path.join(target, 'assets', f));
if (!has('android-icon-foreground.png')) made.expo.android.adaptiveIcon.foregroundImage = has('adaptive-icon.png') ? './assets/adaptive-icon.png' : './assets/icon.png';
if (!has('splash-icon.png')) fs.copyFileSync(path.join(target, 'assets', 'icon.png'), path.join(target, 'assets', 'splash-icon.png'));
fs.writeFileSync(path.join(target, 'app.json'), JSON.stringify(made, null, 2) + '\n');

// package.json: "npm run game"
const pkgFile = path.join(target, 'package.json'), pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
pkg.name = slug; pkg.scripts = Object.assign({}, pkg.scripts, { game: 'node scripts/build-game.js' });
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');

// 4. Oyun sayfasını uygulamaya göm
sh('node scripts/build-game.js', target);

console.log(`
Hazır: ${target}
  Oyun sayfası   game/index.html   (tarayıcıda çift tıklayıp aç; değiştirince: npm run game)
  Telefon kabuğu App.js            (reklam ve ürün kimlikleri en üstteki CONFIG'de)
  Mağaza kimliği ${id}   (ilk gönderimden sonra değiştirilemez)
Sıradaki: oyunu game/index.html içinde yaz, sonra telefonda dene (skill → references/magazaya-cikis.md).`);
