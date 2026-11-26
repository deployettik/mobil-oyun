#!/usr/bin/env node
// Oyun mağazada yayında mı? Proje klasöründe çalıştır (app.json'dan kimliği okur) ya da kimliği elle ver:
//   node magaza-kontrol.js [com.yayinci.oyunadi] [ülke kodu, varsayılan tr]
// App Store: Apple'ın herkese açık arama servisine kimlikle sorar. Yeni yayınlanan uygulama numarasıyla (id=…) sorulduğunda
// saatlerce boş dönebilir; paket kimliğiyle (bundleId=…) sorgu daha erken sonuç verir, o yüzden o kullanılır.
// Google Play: mağaza sayfası açılıyor mu diye bakar.
const fs = require('fs');
let id = process.argv[2], country = process.argv[3] || 'tr';
let androidId = id;
if (!id) {
  try { const e = JSON.parse(fs.readFileSync('app.json', 'utf8')).expo; id = e.ios && e.ios.bundleIdentifier; androidId = (e.android && e.android.package) || id; }
  catch (e) { console.error('app.json okunamadı; kimliği elle ver: node magaza-kontrol.js com.yayinci.oyunadi'); process.exit(1); }
}
(async () => {
  try {
    const r = await (await fetch(`https://itunes.apple.com/lookup?bundleId=${encodeURIComponent(id)}&country=${country}&t=${Date.now()}`)).json();
    const a = r.results && r.results[0];
    if (a) console.log(`App Store: YAYINDA  "${a.trackName}" ${a.version}  (${new Date(a.currentVersionReleaseDate).toLocaleString('tr-TR')})\n  https://apps.apple.com/${country}/app/id${a.trackId}\n  mağaza dilleri: ${(a.languageCodesISO2A || []).join(', ')}  ·  puan: ${a.userRatingCount || 0} oy`);
    else console.log(`App Store: "${country}" mağazasında görünmüyor (${id}). İnceleme sürüyor, sürüm elle yayınlanmayı bekliyor ya da bu ülkede satışta değil olabilir; App Store Connect'teki durum kesin olandır.`);
  } catch (e) { console.log('App Store: sorgulanamadı (' + e.message + ')'); }
  try {
    const r = await fetch(`https://play.google.com/store/apps/details?id=${encodeURIComponent(androidId)}&hl=tr`, { redirect: 'follow' });
    console.log(r.status === 200 ? `Google Play: YAYINDA\n  https://play.google.com/store/apps/details?id=${androidId}` : `Google Play: herkese açık sayfa yok (${androidId}, HTTP ${r.status}). İncelemede ya da yalnızca test kanalında olabilir; Play Console'daki durum kesin olandır.`);
  } catch (e) { console.log('Google Play: sorgulanamadı (' + e.message + ')'); }
})();
