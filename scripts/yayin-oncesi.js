#!/usr/bin/env node
// Mağazaya göndermeden önce proje klasöründe çalıştır: unutulan test kimliği, doldurulmamış yer tutucu, bayat game.js gibi
// reddedilmeye ya da gelirsiz yayına yol açan hataları yakalar.
//   node yayin-oncesi.js [ios|android|hepsi]     (varsayılan: hepsi)
// Çıkış kodu: HATA varsa 1. UYARI'lar gönderime engel değildir ama okunmalıdır.
const fs = require('fs');
const path = require('path');
const which = process.argv[2] || 'hepsi', IOS = which !== 'android', AND = which !== 'ios';
let errors = 0, warns = 0;
const err = m => { errors++; console.log('HATA   ' + m); };
const warn = m => { warns++; console.log('UYARI  ' + m); };
const ok = m => console.log('tamam  ' + m);
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } };
const SAMPLE = 'ca-app-pub-3940256099942544'; // Google'ın örnek yayıncı kimliği: bununla gösterilen reklam para kazandırmaz

const appRaw = read('app.json');
if (!appRaw) { console.error('Bu klasörde app.json yok. Proje klasöründe çalıştır.'); process.exit(1); }
const app = JSON.parse(appRaw).expo, appJs = read('App.js') || '';

// 1. Oyun sayfası uygulamaya gömülü mü?
const html = read('game/index.html'), built = read('game.js');
if (html == null) err('game/index.html yok.');
else if (built == null || !built.endsWith('export default ' + JSON.stringify(html) + ';\n')) err('game.js bayat: game/index.html değişmiş ama "npm run game" çalıştırılmamış. Derlemeye eski oyun girer.');
else ok('game.js güncel (' + Math.round(html.length / 1024) + ' KB)');
if (html) {
  if (/<script[^>]+src=["']https?:|<link[^>]+href=["']https?:|url\(\s*["']?https?:/i.test(html)) warn('Oyun sayfası internetten dosya yüklüyor (script/link/url). İnternetsiz açılışta eksik kalır; dosyayı sayfanın içine göm.');
  if (/\b(alert|confirm|prompt)\s*\(/.test(html.replace(/Alert\.prompt/g, ''))) warn('Oyun sayfasında alert/confirm/prompt çağrısı var; telefonda çalışmaz ya da çirkin görünür; oyunun kendi penceresini kullan (yalnızca tarayıcıda çalışan bir yedekse sorun değil).');
  if (!/viewport-fit=cover/.test(html)) warn('viewport meta etiketinde viewport-fit=cover yok; çentikli telefonlarda kenarlarda boş şerit kalır.');
}

// 2. Kimlikler
const iosId = app.ios && app.ios.bundleIdentifier, andId = app.android && app.android.package;
if (IOS && (!iosId || /ornek|example|yayinci/i.test(iosId))) err('app.json → ios.bundleIdentifier gerçek kimlik değil: ' + iosId);
if (AND && (!andId || /ornek|example|yayinci/i.test(andId))) err('app.json → android.package gerçek kimlik değil: ' + andId);

// 3. Reklam kimlikleri
const ads = (app.plugins || []).find(p => Array.isArray(p) && p[0] === 'react-native-google-mobile-ads');
if (ads) {
  const unit = (kind, os) => { const m = appJs.match(new RegExp(kind + '\\s*[:=]\\s*\\{[^}]*?' + os + '\\s*:\\s*(null|[\'"][^\'"]*[\'"])')); return m ? m[1].replace(/['"]/g, '') : undefined; };
  for (const [os, on, key] of [['ios', IOS, 'iosAppId'], ['android', AND, 'androidAppId']]) {
    if (!on) continue;
    const appId = ads[1] && ads[1][key];
    if (!appId || appId.startsWith(SAMPLE)) err(`app.json → ${key} hâlâ Google'ın örnek kimliği. AdMob'da ${os} uygulamasını aç ve kendi kimliğini yaz.`);
    else ok(`${key} girilmiş`);
    const rw = unit('(?:rewarded|REWARDED_UNIT)', os), it = unit('(?:interstitial|INTER_UNIT)', os);
    if (rw === undefined) warn(`App.js içinde ${os} ödüllü reklam birimi bulunamadı (dosya şablondan farklıysa elle kontrol et).`);
    else if (rw === 'null' || rw.startsWith(SAMPLE)) err(`App.js → ${os} ödüllü reklam birimi girilmemiş: yayında test reklamı çıkar, gelir gelmez.`);
    else ok(`${os} ödüllü reklam birimi girilmiş`);
    if (it === 'null') warn(`App.js → ${os} ekran arası reklam birimi boş: bu platformda ekran arası reklam hiç çıkmaz (bilerek kapalıysa sorun değil).`);
    if (appId && rw && rw !== 'null' && !appId.startsWith(SAMPLE) && appId.split('~')[0] !== rw.split('/')[0]) err(`${os}: uygulama kimliği ile reklam birimi farklı AdMob hesaplarına ait görünüyor.`);
  }
} else ok('Reklam eklentisi yok (reklamsız oyun)');

// 4. Derleme profilleri
const eas = JSON.parse(read('eas.json') || '{}');
if (!eas.build || !eas.build.production) err('eas.json içinde "production" derleme profili yok.');
else if (eas.build.production.env && eas.build.production.env.EXPO_PUBLIC_TEST_ADS) err('eas.json → production profili test reklamı açıyor (EXPO_PUBLIC_TEST_ADS). Mağaza derlemesi gerçek reklam göstermeli.');
else ok('production profili gerçek reklam gösteriyor');

// 5. Mağaza metinleri ve sayfalar
const store = read('store.config.json');
if (IOS && store) {
  const info = (JSON.parse(store).apple || {}).info || {};
  for (const [lang, t] of Object.entries(info)) {
    if (/ORNEK-ADRES|example\.com/.test((t.privacyPolicyUrl || '') + (t.supportUrl || ''))) err(`store.config.json (${lang}) → gizlilik/destek adresi yer tutucu.`);
    if ((t.title || '').length > 30) err(`store.config.json (${lang}) → başlık 30 karakteri geçiyor (${t.title.length}).`);
    if ((t.subtitle || '').length > 30) err(`store.config.json (${lang}) → alt başlık 30 karakteri geçiyor (${t.subtitle.length}).`);
    if (/ALT-BASLIK|ACIKLAMA|TANITIM-METNI|anahtar,kelimeler/.test(JSON.stringify(t))) err(`store.config.json (${lang}) → doldurulmamış metin var.`);
    const kw = (t.keywords || []).join(','); if (kw.length > 100) err(`store.config.json (${lang}) → anahtar kelimeler 100 karakteri geçiyor (${kw.length}).`);
    if ((t.promoText || '').length > 170) err(`store.config.json (${lang}) → tanıtım metni 170 karakteri geçiyor.`);
  }
}
for (const f of ['store/gizlilik.html', 'store/index.html']) { const t = read(f); if (t && /ILETISIM-EPOSTASI/.test(t)) err(f + ' → iletişim e-postası yazılmamış.'); }

// 6. İkon: 1024x1024, saydamlık yok
const iconPath = app.icon && path.resolve(app.icon);
if (!iconPath || !fs.existsSync(iconPath)) err('app.json → icon dosyası yok.');
else {
  const b = fs.readFileSync(iconPath), w = b.readUInt32BE(16), h = b.readUInt32BE(20), ct = b[25];
  if (w !== 1024 || h !== 1024) err(`İkon ${w}x${h}; 1024x1024 olmalı.`);
  else if (IOS && (ct === 6 || ct === 4)) err('İkonda saydamlık kanalı var; App Store kabul etmez (goruntu.js ile üretilen ikon saydamsızdır).');
  else ok('İkon 1024x1024, saydamlık yok');
}

// 7. Satın alma: geri yükleme düğmesi
if (/skuNoAds\s*:\s*['"]/.test(appJs) && html && !/t:\s*['"]restore['"]/.test(html)) err('Bir kez alınan ürün var ama oyunda "Satın alımları geri yükle" düğmesi yok; Apple bunu şart koşar.');

console.log(`\n${errors} hata, ${warns} uyarı.` + (errors ? ' Hatalar giderilmeden mağaza derlemesi alma.' : ' Gönderime hazır görünüyor; telefonda son bir kez dene.'));
process.exit(errors ? 1 : 0);
