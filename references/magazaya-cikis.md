# Derleme, App Store'a çıkış ve yayın sonrası

Mağazaların kuralları, ücretleri ve ekran ölçüleri zamanla değişir. Buradaki sayıları başlangıç noktası say; bir şey uymuyorsa mağazanın güncel sayfasına bak ve `BENIOKU.md`'ye not düş. Android için ayrıca `google-play.md`.

İçindekiler: hesaplar · EAS ile derleme · telefonda deneme · mağaza malzemesi · gönderim · App Store Connect formları · inceleme ve ret nedenleri · yayın sonrası · sık çıkan hatalar

## Hesaplar (kullanıcı açar)

| Hesap | Ücret | Not |
|---|---|---|
| Expo (expo.dev) | Ücretsiz | Derlemeler burada yapılır. Ücretsiz planda aylık derleme sayısı sınırlıdır ve sıra beklenebilir. |
| Apple Developer Program | Yıllık 99 $ | developer.apple.com. Bireysel hesapta mağazada kişinin adı, şirket hesabında şirket adı görünür (şirket için D-U-N-S numarası istenir). Onay birkaç gün sürebilir. |
| Google Play Console | Bir kerelik 25 $ | `google-play.md` |
| Google AdMob | Ücretsiz | Reklam varsa. `para-kazanma.md` |

Apple hesabında iki adımlı doğrulama açık olmalı. AB ülkelerinde dağıtım için Apple ayrıca "tüccar" beyanı ister (adres ve telefon mağazada görünür); yalnızca Türkiye'de ya da AB dışında yayınlanacaksa gerekmez.

## EAS ile derleme

Derleme Expo'nun bulut servisinde (EAS) yapılır; iOS için Mac gerekmez.

```
npx eas-cli login                                   # bir kez; kullanıcı kendi girer
npx eas-cli init                                    # bir kez; projeyi Expo hesabına bağlar (app.json'a projectId yazar)
npx eas-cli build -p android --profile apk          # Android deneme
npx eas-cli build -p ios --profile testflight       # iPhone deneme
npx eas-cli build -p ios --profile production       # App Store derlemesi
npx eas-cli build -p android --profile production   # Google Play derlemesi (.aab)
```

- `login` ve ilk iOS derlemesi soru sorar (Apple kimliği, parola, doğrulama kodu). Bunları kullanıcı kendi terminalinde yapsın: Claude Code'da `! npx eas-cli login` yazarak. İlk derlemede EAS'ın imzalama sertifikalarını **kendisinin oluşturmasına** izin ver ("yes"); elle uğraşma. Android'de imza anahtarını da EAS üretip saklar.
- Sonraki derlemeleri `--non-interactive` ile arka planda çalıştırabilirsin. Derleme 10-30 dakika sürer; durumu `npx eas-cli build:list --limit 3` gösterir.
- **Proje bir git deposu değilse** komutların başına `EAS_NO_VCS=1` koy (yoksa EAS git arar ve durur).
- **Windows PowerShell'de** `npx` betik engeline takılırsa `npx.cmd` yaz.
- Derlemeden önce her seferinde: `npm run game`.
- Derleme başarısız olursa çıkan bağlantıdaki kayıtta ilk hataya bak; en sık neden, bir paketin Expo sürümüyle uyumsuz olmasıdır (`npx expo install --check` düzeltir) ve `npx expo-doctor` çoğunu önceden söyler.

## Telefonda deneme

- **Android:** `apk` derlemesinin bağlantısını telefonda aç, indir, kur ("bilinmeyen kaynak" iznini ister).
- **iPhone:** `npx eas-cli submit -p ios --profile testflight --latest` derlemeyi App Store Connect'e yollar. Birkaç dakikalık işlemeden sonra kullanıcı telefonuna **TestFlight** uygulamasını kurar, aynı Apple kimliğiyle girer ve oyunu oradan yükler. Başkalarına denetmek için App Store Connect → TestFlight'ta test kullanıcısı eklenir.

Deneme listesi: açılış ekranı sıçramıyor · çentik ve alt çubuk bir şeyin üstüne gelmiyor · bütün düğmeler parmakla rahat basılıyor · oyunu tamamen kapatıp açınca kayıt duruyor · arka plana atıp 5 dakika sonra dönünce zaman doğru ilerlemiş · ödüllü reklam açılıyor, sonuna kadar izlenince ödül geliyor, erken kapatınca gelmiyor · uçak modunda oyun açılıyor ve oynanıyor · satın alma varsa: fiyat görünüyor, alım tamamlanıyor, geri yükleme çalışıyor.

## Mağaza malzemesi

**İkon.** 1024×1024, saydamlık yok, köşeleri yuvarlatma (mağaza kendisi yuvarlatır). Küçükken de okunmalı: tek bir güçlü şekil, az ayrıntı, yazı yok ya da en fazla bir-iki harf. Bir HTML/SVG sayfası olarak çiz ve üret:
`node <skill>/scripts/goruntu.js store/ikon.html assets/icon.png --boyut ikon`
Aynı çizimi açılış resmi (`assets/splash-icon.png`) ve Android ön plan resmi için de üret; Android ön planında çizim ortadaki %66'ya sığmalı.

**Ekran görüntüleri.** App Store'da zorunlu olan büyük iPhone seti: 1320×2868 (dikey) ya da 2868×1320 (yatay); 3-8 adet. `supportsTablet: false` ise iPad seti istenmez. Oyunun tanıtım kipinden üret:
`node <skill>/scripts/goruntu.js "game/index.html?demo=1&ekran=harita" store/screenshots/1-harita.png --boyut iphone-dikey`
İlk iki görüntü mağaza aramasında görünen tek şeydir: oyunun en çekici, en dolu ekranlarını öne koy. Üstüne kısa bir başlık yazmak (5-6 kelime, ne yaptığını söyleyen) işe yarar; başlıklı görüntüyü, oyun ekranını bir `<iframe>` ile içine alan küçük bir HTML sayfası yapıp yine `goruntu.js` ile çekebilirsin. Görüntüler oyunun gerçek ekranlarını göstermelidir; oyunda olmayan bir şeyi gösteren görsel ret nedenidir.

**Metinler** (`store.config.json`, her dil için):
- Başlık ≤ 30 karakter: oyunun adı + ne olduğu ("Yol Patronu: TIR Şirketi"). Aranan kelimeyi başlığa koymak en güçlü arama sinyalidir.
- Alt başlık ≤ 30 karakter: vaadi söyle.
- Anahtar kelimeler: toplam ≤ 100 karakter, virgülle, boşluksuz; başlıkta geçenleri tekrarlama, rakip oyun adı ve marka yazma.
- Açıklama: ilk iki satır en önemlisi; sonra madde madde özellikler; sonda dil, internet gereksinimi, reklam ve satın alma hakkında dürüst bir not.
- Tanıtım metni ≤ 170 karakter (inceleme olmadan değiştirilebilir).
- Kategoriler ve yaş derecelendirmesi (`advisory`): her soruyu oyunun gerçeğine göre cevapla (reklam var mı, sohbet var mı, kullanıcı içeriği var mı, şans oyunu benzetimi var mı).

**Gizlilik ve destek sayfaları.** `store/gizlilik.html` ve `store/index.html` şablonlarını oyunun gerçekte yaptıklarına göre düzenle, iletişim e-postasını yaz ve herkese açık bir adreste yayınla (kullanıcının kendi sitesi, GitHub Pages, Netlify vb.). Adresleri `store.config.json` → `privacyPolicyUrl`, `supportUrl` alanlarına yaz. Adreslerin açıldığını tarayıcıdan doğrula; açılmayan gizlilik adresi doğrudan rettir.

## Gönderim

```
node <skill>/scripts/yayin-oncesi.js ios            # hata varsa dur, düzelt
npm run game
npx eas-cli build -p ios --profile production
npx eas-cli submit -p ios --profile production --latest
npx eas-cli metadata:push                            # store.config.json'daki metinleri ve yaş derecelendirmesini yazar
```

İlk `submit`, App Store Connect'te uygulama kaydını oluşturur ve uygulama numarasını verir; bunu `eas.json` → `submit.production.ios.ascAppId` içine ve `BENIOKU.md`'ye yaz ki sonraki gönderimler sormasın.

## App Store Connect'te elle doldurulanlar

`metadata:push` metinleri yazar; şunlar sitede (appstoreconnect.apple.com) elle yapılır. Kullanıcıya sırayla söyle ya da tarayıcı araçların varsa onun onayıyla birlikte doldur:

1. **Ana dil** (Uygulama Bilgileri): oyunun dili.
2. **Ekran görüntüleri:** sürüm sayfasına numara sırasıyla yükle.
3. **Uygulama Gizliliği:** Reklamsız, çevrimdışı oyunda "veri toplanmıyor". AdMob varsa "veri topluyor: evet" ve üçüncü taraf reklam için: Konum → Yaklaşık konum · Tanımlayıcılar → Cihaz kimliği · Kullanım verileri → Ürün etkileşimi, Reklam verileri · Tanılama → Çökme ve performans verileri. Amaç: "Üçüncü taraf reklamcılığı" (tanılama için "Analiz"); kullanıcıyla ilişkilendirilmiyor; takip için kullanılıyor: **hayır** (kabuk yalnızca kişiselleştirilmemiş reklam ister). Çevrimiçi özellik varsa `cevrimici.md`'deki ekleri de işaretle. Formu **yayınlamayı** (Publish) unutma.
4. **Fiyat ve Kullanılabilirlik:** ücretsiz; ülkeler. Oyun tek dildeyse o dilin konuşulduğu ülkelerle başlamak makuldür.
5. **Satın almalar** varsa sürüm sayfasında seç (`para-kazanma.md`).
6. **Sürüm sayfası:** derlemeyi (Build) seç; inceleme iletişim bilgileri (ad, telefon, e-posta); giriş gerekmiyorsa demo hesap kutusunu boşalt; **inceleme notu**: oyunun nasıl oynandığını iki cümleyle, varsa reklam, satın alma ve sohbetin nerede olduğunu yaz. İyi bir not, incelemecinin aradığını bulamayıp reddetmesini önler.
7. **Yayın biçimi:** "elle yayınla" seçiliyse onaydan sonra yayın düğmesine kullanıcı basar; "otomatik" seçiliyse onaylanınca kendiliğinden çıkar. Kullanıcıya hangisini istediğini sor.
8. **İncelemeye Ekle → Gönder.** Bu adımdan önce kullanıcının onayını al.

## İnceleme ve sık ret nedenleri

İnceleme çoğunlukla bir-iki gün sürer. Ret gelirse App Store Connect'teki mesaj nedeni ve kural numarasını söyler; panik yok, düzeltilip yeniden gönderilir. Mesajı kullanıcıdan al, nedeni sade dille açıkla, düzelt.

| Neden | Önlemi |
|---|---|
| Çökme ya da açılmama | TestFlight'ta gerçek telefonda dene; uçak modunda dene. AdMob uygulama kimliği yanlışsa açılışta çöker. |
| "Web sitesinin paketi" izlenimi (asgari işlev) | Oyun uygulamaya gömülü ve internetsiz çalışır, titreşim/kayıt/hatırlatma gibi telefon özellikleri kullanır, tarayıcı arayüzü ve dış bağlantı yoktur. İnceleme notunda oyunun cihazda çalıştığını belirt. |
| Gizlilik adresi açılmıyor / beyan eksik | Adresi doğrula; Uygulama Gizliliği formunu gerçeğe göre doldur ve yayınla. |
| Satın alma: geri yükleme yok, ürün gönderilmemiş | `para-kazanma.md` |
| Kullanıcı içeriği (sohbet, takma ad) için önlem yok | `cevrimici.md`: süzgeç, şikâyet, engelleme, 24 saatte yanıt. |
| Test reklamı ya da yer tutucu içerik | `yayin-oncesi.js` yakalar. |
| Başka oyunun kopyası, başkasının markası | Özgün ad, özgün görsel. |
| Görseller oyunu yansıtmıyor | Ekran görüntüleri gerçek oyun ekranı olsun. |
| Yanlış yaş derecelendirmesi | Soruları gerçeğe göre cevapla. |

## Yayın sonrası

- **Yayında mı?** `node <skill>/scripts/magaza-kontrol.js` (proje klasöründe). Yeni yayınlanan oyun doğrudan bağlantıyla hemen açılır ama mağaza aramasında görünmesi bir güne kadar sürebilir.
- **Reklam geliri:** AdMob'da uygulamayı mağaza kaydına bağla, `app-ads.txt` kur (`para-kazanma.md`).
- **Güncelleme döngüsü:** oyunu değiştir → `app.json`'da `version` artır (1.0.0 → 1.0.1) → `store.config.json`'da `apple.version` aynı olsun → `npm run game` → `yayin-oncesi.js` → production derlemesi → `submit` → App Store Connect'te yeni sürüm sayfasında "bu sürümdeki yenilikler" → incelemeye gönder. Güncelleme eski kayıtları açabilmeli: göndermeden önce bir önceki sürümün kaydıyla dene.
- **Yorumlar ve çökme raporları** App Store Connect'te. Yorumlara kısa ve nazik cevap yaz; hata bildirimlerini `BENIOKU.md`'ye işle.
- **Puan isteme:** oyun bir başarı anında `{t:'review'}` gönderir; mağaza pencereyi yılda birkaç kezle sınırlar, bu yüzden en mutlu anı seç (büyük bir hedefin tamamlanması), açılışı ya da kaybı değil.
- **Bulunurluk:** başlık, alt başlık, anahtar kelimeler ve ilk iki ekran görüntüsü en çok etki edenlerdir; birkaç haftalık veriden sonra gözden geçir.
- **Yıllık yükümlülükler:** Apple üyeliği yenilenmezse oyun mağazadan kalkar. Mağazalar zaman zaman yeni beyan ve asgari sürüm şartı getirir; e-postalarını izlemesini kullanıcıya söyle.

## Sık çıkan hatalar

| Belirti | Neden / çözüm |
|---|---|
| Derlemede eski oyun var | `npm run game` unutulmuş. |
| Uygulama açılır açılmaz kapanıyor | `app.json`'daki AdMob uygulama kimliği yanlış ya da birim kimliğiyle karıştırılmış. |
| EAS "git" hatası veriyor | `EAS_NO_VCS=1` |
| PowerShell `npx` çalıştırmıyor | `npx.cmd` |
| Gerçek sürümde reklam gelmiyor | Yeni uygulamada normal (günler sürebilir); AdMob'da mağaza bağlantısı ve `app-ads.txt` eksik; kimlikler yanlış platforma yazılmış. |
| Satın alma ürünleri boş geliyor | Ücretli Uygulamalar sözleşmesi/banka/vergi eksik; ürün kimliği farklı; ürün "gönderime hazır" değil. |
| Güncellemeden sonra oyuncular sıfırlandı | Kayıt anahtarı ya da biçimi değişmiş, geçiş adımı yazılmamış. |
| Mağaza kaydında dil İngilizce görünüyor | Uygulama paketi dil beyan etmiyor; `kabuk.md` → `app.json`. |
| Mağaza araması oyunu bulmuyor | Yayından sonraki ilk gün normal; doğrudan bağlantıyı kullan. |
