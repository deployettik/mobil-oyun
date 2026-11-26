# Telefon kabuğu: `App.js`, `app.json`, `eas.json`

Kabuk, oyun sayfasını bir web görünümünde açan ve telefonun sayfaya veremediği şeyleri sağlayan küçük bir Expo uygulamasıdır. Çoğu oyunda `App.js` içinde yalnızca en üstteki `CONFIG` değişir.

## `CONFIG`

| Alan | Anlamı |
|---|---|
| `saveKey` | Kaydın telefondaki anahtarı. Yayından sonra değiştirme. |
| `bg` | Açılış zemini; `app.json` içindeki `backgroundColor` ve splash rengiyle aynı olsun, yoksa açılışta renk sıçrar. |
| `rewarded.ios / .android` | AdMob ödüllü reklam **birimi** kimliği (`ca-app-pub-…/…`). `null` iken test reklamı gösterilir. |
| `interstitial.ios / .android` | Ekran arası reklam birimi. `null` iken o platformda hiç gösterilmez. |
| `skuNoAds` | Bir kez alınan "reklamları kaldır" ürününün kimliği ya da `null`. |
| `skuConsumables` | Tekrar alınabilen ürün kimlikleri ya da `[]`. |
| `texts` | Yükleme yazısı ve iOS yazı penceresinin düğmeleri (oyunun dilinde). |

AdMob **uygulama** kimlikleri (`ca-app-pub-…~…`, yaklaşık işaretiyle) ayrı yerdedir: `app.json` → `plugins` → `react-native-google-mobile-ads` → `iosAppId`, `androidAppId`. Şablondakiler Google'ın örnek kimlikleridir. Uygulama kimliği yanlış ya da boşsa uygulama **açılışta çöker**; birim kimliği ile uygulama kimliğini karıştırma.

## Mesaj dili

Oyun → kabuk: `window.ReactNativeWebView.postMessage(JSON.stringify({...}))`. Kabuk → oyun: sayfadaki `window.__…` fonksiyonlarını çağırır (tanımlı değilse sessizce geçer).

| Oyun gönderir | Kabuk ne yapar | Kabuk çağırır |
|---|---|---|
| `{t:'save', k, v, n}` | `k` anahtarı ve `v` metnini kalıcı depoya yazar; `n` hatırlatma listesidir: `[[zaman_ms, başlık, metin], …]` | — (açılışta kaydı `localStorage[k]`'ya geri koyar) |
| `{t:'ad', id}` | Ödüllü reklamı gösterir | `__adDone(id, true/false)`; reklam hazır değilse hemen `false` |
| `{t:'inter'}` | Hazırsa ekran arası reklamı gösterir | `__interDone(true)` |
| `{t:'buy', sku}` | Satın alma penceresini açar | tüketilen: `__iapDone(sku, işlemKimliği)` · hata/iptal: `__iapErr(kod)` |
| `{t:'restore'}` | Önceki alımları geri yükler | `__iapRestored(true/false)` |
| `{t:'buzz', ms}` | Titreşim (30 ms ve üstü: orta, altı: hafif) | — |
| `{t:'review'}` | 2,5 sn sonra mağaza puan penceresini ister | — |
| `{t:'askNotify'}` | Bildirim izni ister | — |
| `{t:'privacy'}` | Reklam rızası ayar formunu açar | — |
| `{t:'ask', tag, title, msg, cur}` | iOS: yazı soran pencere | `__askDone(tag, yazılan)` |

Kabuğun kendiliğinden bildirdikleri:

- `__iapInfo({p:{sku:'fiyat yazısı'}, noads, ok})`: mağaza fiyatları geldiğinde ve reklamsız alındığında. Açılışta aynı bilgi `window.__iapBoot` olarak da hazırdır. `ok` false ise mağazaya ulaşılamamıştır: satın alma düğmelerini kapalı göster.
- `window.__privacyBtn = true` ve `__privacyOn()`: oyuncuya reklam rızası sorulduysa (AB / Birleşik Krallık) oyun "Reklam gizlilik ayarları" düğmesini göstermelidir.
- Android'de `--st --sr --sb --sl` CSS değişkenleri (kenar boşlukları).

Önemli davranışlar:

- **Reklam ödülü** yalnızca oyuncu reklamı sonuna kadar izlediyse `true` gelir. Erken kapatma `false`.
- **Tüketilen satın alma** iki kez teslim edilebilir (ağ koparsa mağaza yeniden yollar). Oyun işlem kimliklerini kayıtta tutmalı ve aynı kimliği ikinci kez ödüllendirmemelidir.
- **Hatırlatmalar** yalnızca uygulama arka plandayken kurulur, öne gelince silinir; oyun her kayıtta güncel listeyi yollar (en fazla 5, en az 1 dakika sonrası).
- **Fiyat** her zaman mağazadan gelen yazıdır (`p[sku]`); oyuna fiyat yazma, ülkeye göre değişir.

Yeni bir telefon özelliği gerekiyorsa (paylaşma, kamera vb.) aynı kalıpla ekle: oyunda yeni bir `t`, `onMessage` içinde yeni bir dal, gerekiyorsa `__…Done` cevabı. Yeni yerel paket eklemek yeni derleme gerektirir; `npx expo install <paket>` ile kur ki sürüm uyumlu olsun.

## Özellik çıkarmak

Kullanılmayan özelliği kabukta bırakmak zararsız değildir: reklam paketi uygulamada durdukça mağaza gizlilik beyanlarında reklam verisi işaretlenmelidir.

- **Reklamsız oyun:** `App.js`'ten `react-native-google-mobile-ads` içe aktarımını, ödüllü ve ekran arası reklam bölümlerini, rıza (`AdsConsent`) kısmını ve `ad / inter / privacy` dallarını çıkar; `app.json` eklentisini sil; `npm uninstall react-native-google-mobile-ads`.
- **Satışsız oyun:** `skuNoAds: null`, `skuConsumables: []` bırakmak yeter (mağazaya bağlanılmaz). Tamamen çıkarmak için `expo-iap` içe aktarımını, mağaza bölümünü, `buy / restore` dallarını ve `app.json`'daki `"expo-iap"` eklentisini sil; `npm uninstall expo-iap`.
- **Hatırlatmasız oyun:** oyun `n` göndermez ve `askNotify` istemezse hiçbir şey olmaz.

## `app.json`

- `orientation`: `portrait` ya da `landscape`. Oyun tek yönde tasarlanır.
- `ios.bundleIdentifier`, `android.package`: kalıcı kimlik. İlk gönderimden sonra değişmez.
- `ios.supportsTablet: false`: iPad ekran görüntüsü ve iPad düzeni zorunluluğunu kaldırır. Oyun iPad'de de iyi görünecek şekilde tasarlandıysa aç.
- `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`: her gönderimde sorulan şifreleme sorusunu baştan cevaplar (oyun kendi şifrelemesini yapmıyorsa doğrudur).
- `version`: oyuncunun gördüğü sürüm (1.0.0). Her mağaza güncellemesinde elle artır. Derleme numarasını EAS kendisi artırır (`eas.json`: `appVersionSource: remote`, `autoIncrement`).
- `icon`: 1024×1024, saydamlık yok. `android.adaptiveIcon.foregroundImage`: Android ikonun kenarlarını kırpar; çizimi ortadaki %66'lık alana sığdır.
- Mağazada görünen dil uygulama paketinin beyan ettiği dildir; yalnızca Türkçe bir oyun İngilizce görünebilir. Düzeltmek için `app.json`'a dil beyanı eklenir (Expo'nun `locales` ayarı); güncel sözdizimini Expo belgelerinden doğrula.

## `eas.json` profilleri

| Profil | Ne için | Reklam |
|---|---|---|
| `production` | Mağazaya gidecek derleme (iOS .ipa, Android .aab) | gerçek |
| `testflight` | iPhone'da deneme (TestFlight'a gönderilir, incelemeye değil) | test |
| `apk` | Android telefona doğrudan kurulan deneme | test |

`EXPO_PUBLIC_TEST_ADS=1` test reklamını açan anahtardır; `production` profiline asla koyma.

## Neden Expo Go ile denenmiyor

Kabuk yerel paketler (reklam, satın alma) içerir; bunlar Expo Go uygulamasında yoktur. Telefonda deneme her zaman bir derlemeyle (`apk` ya da `testflight`) yapılır. Oyunun kendisi tarayıcıda geliştirildiği için bu yavaşlık günlük işi etkilemez; derleme yalnızca telefon hissini ve kabuk özelliklerini denemek içindir.
