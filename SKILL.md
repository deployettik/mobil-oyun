---
name: mobil-oyun
description: Kod bilmeyen birinin fikrinden App Store ve Google Play'de yayında bir telefon oyununa kadar bütün yolu yürütür - oyunu tasarlar, tek dosyalık bir oyun sayfası olarak yazar, Expo kabuğuyla telefona gömer (kayıt, ödüllü reklam, uygulama içi satın alma, titreşim, hatırlatma), ikon ve mağaza görsellerini üretir, Mac olmadan buluttan derler ve mağazalara gönderir. Kullanıcı "oyun yapmak istiyorum", "telefon oyunu", "mobil oyun", "oyunumu App Store'a / Play Store'a koy", "oyundan para kazanmak", "oyuna reklam ekle", "idle / tycoon / bulmaca oyunu yap", "oyunum yayınlandı mı", "oyunum reddedildi" dediğinde ya da bir oyun fikrini anlatmaya başladığında kullan; kullanıcı teknik terim kullanmasa ve yalnızca "aklımda bir oyun var" dese bile. Var olan bir HTML oyununu telefona taşımak ve yayındaki oyunu güncellemek de buna dahildir.
---

# Mobil Oyun

Bu skill, gerçekten yayınlanmış bir oyunun (tek kişinin, Windows bilgisayarda, Mac'siz ve oyun motoru kullanmadan çıkardığı bir tycoon oyunu) yolunu tekrarlanabilir hâle getirir. Karşındaki kişi büyük olasılıkla programcı değil: bir fikri var, gerisini senden bekliyor.

## Kimle çalışıyorsun

Kullanıcı oyunu **oynayarak** değerlendirir, kodu okuyarak değil. Buna göre davran:

- Teknik kararları kendin ver ve tek cümleyle söyle. "Hangi çerçeveyi kullanalım?" diye sorma; oyunun nasıl hissettirdiğiyle ilgili şeyleri sor (tema, hız, zorluk, ton).
- Terimi ilk geçtiği yerde gündelik dille açıkla ("derleme: oyunun telefona kurulabilir hâle getirilmesi"), sonra kısaca kullan.
- Her çalışma turunun sonunda kullanıcının **deneyebileceği** bir şey bırak: tarayıcıda açılan bir sayfa, telefona kurulan bir sürüm. "Şuna bas, şunu göreceksin" diye söyle.
- Kullanıcının bizzat yapması gerekenleri (hesap açmak, ödeme, kimlik doğrulama, mağaza formları) tıklanacak yeri ve yazılacak değeri vererek adım adım anlat. Parola ve doğrulama kodlarını kullanıcı kendi girer.
- Kullanıcının dilinde konuş; oyunun dili de varsayılan olarak o dildir.

## Mimari ve nedeni

```
proje/
├── game/index.html     OYUNUN TAMAMI: tek dosya (kurallar, ekranlar, yazı tipleri, sesler içinde)
├── game.js             game/index.html'den üretilir (npm run game); elle dokunulmaz
├── App.js              telefon kabuğu: sayfayı gömer; kayıt, reklam, satın alma, titreşim, hatırlatma
├── app.json            uygulamanın adı, kimliği, ikonu, ekran yönü
├── eas.json            derleme profilleri: production (mağaza), testflight ve apk (test reklamlı deneme)
├── store.config.json   App Store metinleri ve yaş derecelendirmesi
├── store/              gizlilik ve destek sayfaları, ekran görüntüleri
└── BENIOKU.md          projenin defteri: ne yapıldı, ne kaldı, hangi kimlik nereye yazıldı
```

Oyun bir web sayfasıdır, uygulama onu içine gömen ince bir kabuktur. Bu tercih tek kişilik, motorsuz üretim içindir: sayfa bilgisayardaki tarayıcıda anında açılır (her değişiklik saniyede denenir, telefon derlemesi beklenmez), tek dosya olduğu için sen de bütününü görerek çalışırsın, internetsiz oynanır ve aynı oyun hem iOS'a hem Android'e gider. Bedeli: hızlı aksiyon ve 3B için uygun değildir. Menü, kart, harita, sayı ve zamanlama üzerine kurulu oyunlar (tycoon, idle, bulmaca, kelime, kart, strateji, simülasyon, metin macerası) için çok iyidir; parmak refleksi isteyen bir platform ya da yarış oyunu isteniyorsa bunu baştan söyle ve fikri bu kalıba uyan bir biçime çekmeyi öner.

Kabukla oyun küçük bir mesaj diliyle konuşur (oyun "reklam göster" der, kabuk "izlendi" diye cevaplar). Oyun sayfası kabuğun olmadığı yerde, yani tarayıcıda da eksiksiz çalışmalıdır; geliştirmenin hızı buna bağlıdır.

## Yol haritası

Kullanıcının nerede olduğunu anla (fikir mi var, yarım oyun mu, yayındaki oyun mu) ve oradan devam et. Her aşamanın ayrıntısı kendi rehberinde; o aşamaya gelince oku.

| Aşama | Ne çıkar | Oku |
|---|---|---|
| 1. Fikir | Bir sayfalık oyun tanımı, kullanıcı onaylar | `references/oyun-tasarimi.md` |
| 2. Kurulum | Çalışan boş proje | aşağıda |
| 3. Oyun | Tarayıcıda oynanan oyun, tur tur büyür | `references/oyun-sayfasi.md` |
| 4. Telefon | Kullanıcının telefonunda deneme sürümü | `references/kabuk.md`, `references/magazaya-cikis.md` |
| 5. Para | Reklam ve satın alma | `references/para-kazanma.md` |
| 6. Mağaza | Görseller, metinler, gizlilik, gönderim | `references/magazaya-cikis.md` (iOS), `references/google-play.md` (Android) |
| 7. Yayın sonrası | Güncelleme, yorumlar, reklam geliri | `references/magazaya-cikis.md` son bölüm |
| İsteğe bağlı | Sıralama, sohbet gibi çevrimiçi özellikler | `references/cevrimici.md` |

**Hesapları erken başlat.** Apple Developer (yıllık 99 $) ve Google Play (bir kerelik 25 $) hesaplarının onayı günler sürebilir; Google'ın yeni kişisel hesaplarda yayından önce istediği kapalı test iki hafta tutar. Fikir netleşir netleşmez kullanıcıya bunları söyle ki oyun bittiğinde hesap beklenmesin. Ayrıntı ve güncel koşullar mağaza rehberlerinde.

### 1. Fikir

`references/oyun-tasarimi.md` dosyasını oku. Kullanıcıyla kısa bir konuşmada şunları netleştir: oyuncu ne yapıyor (bir cümle), neden tekrar açıyor, tema ve ton, dikey mi yatay mı. Sonra bir sayfalık tanımı yaz ve onay al. İlk sürümü küçük tut: yayınlanmış küçük bir oyun, bitmemiş büyük bir oyundan değerlidir; fazlası güncellemeyle gelir.

Başka bir oyunun adını, karakterlerini, görsellerini ya da bölümlerini kopyalama. Aynı türde, benzer mekanikle özgün bir oyun yapılabilir; kullanıcı belirli bir oyunun aynısını isterse türünü ve sevdiği yanını alıp özgün bir tema öner. Mağazalar da kopyaları kaldırır.

### 2. Kurulum

Önce `node --version` ile Node.js'in kurulu olduğuna bak (yoksa kullanıcıya nodejs.org'dan LTS sürümünü kurdur). Sonra:

```
node <skill>/scripts/yeni-oyun.js --klasor <yol> --ad "Oyun Adı" --kimlik com.yayinci.oyunadi --yon portrait --renk "#16202b" --yayinci "Yayıncı Adı"
```

Betik güncel Expo iskeletini kurar, kabuğun paketlerini o günkü Expo sürümüyle uyumlu sürümlerde ekler ve şablonu yerleştirir; içinde küçük, çalışan bir başlangıç oyunu vardır. `--kimlik` mağazadaki kalıcı kimliktir ve **ilk gönderimden sonra değiştirilemez**; kullanıcıyla birlikte seç (alan adının tersi + oyun adı; yalnızca küçük harf ve rakam). Ad sonradan değişebilir.

Kurulumdan sonra `BENIOKU.md` dosyasını oluştur. Bu dosya projenin hafızasıdır: kullanıcı günler sonra başka bir oturumda döndüğünde nerede kalındığını buradan okursun. Komutları, alınan kimlikleri (AdMob, mağaza uygulama numarası), yapılanları ve sıradaki adımları yaz; her önemli adımdan sonra güncelle. Parola ve gizli anahtar yazma.

Kullanıcının elinde zaten bir HTML oyunu varsa aynı betikle proje kur, oyununu `game/index.html` yerine koy ve `references/oyun-sayfasi.md` içindeki "Var olan oyunu taşımak" bölümünü izle.

### 3. Oyun

`references/oyun-sayfasi.md` dosyasını oku; oyunun iskeleti, kayıt, zaman, dokunmatik ekran ve çizim kuralları orada. Çalışma düzeni:

1. `game/index.html` içinde yaz. Önce çekirdek döngü (oyuncunun en sık yaptığı şey) tek başına keyifli olsun; ilerleme, mağaza, görevler sonra gelir.
2. Kendin dene: `node <skill>/scripts/goruntu.js game/index.html <scratch>/bak.png --boyut iphone-dikey` ile resmini çek ve bak. Taşan yazı, ekrana sığmayan düğme, okunmayan renk gibi kusurları kullanıcıdan önce sen yakala. Kuralları (kazanç, fiyat, denge) Node ile de sınayabilirsin: çekirdek, ekrandan bağımsız fonksiyonlar olarak yazılır.
3. Kullanıcıya dosyayı tarayıcıda açtır, oynat, ne hissettiğini sor. Geri bildirimi uygula, tekrarla.

Tek dosya büyüdükçe (binlerce satır olur, bu normal) dosyayı baştan sona okuma; ilgili bölümü ara ve yalnızca orayı düzenle.

### 4. Telefon

Tarayıcıda iyi görünen oyun telefonda farklı hissettirir (parmak fareden kalındır, ekran küçüktür, çentik vardır); erken dene. `npm run game` ile sayfayı uygulamaya göm, sonra deneme sürümü al:

- **Android telefon:** `npx eas-cli build -p android --profile apk` → çıkan bağlantıyı telefonda açıp kur. Hesap ücreti gerekmez, en hızlı yol budur.
- **iPhone:** Apple Developer hesabı şarttır. `npx eas-cli build -p ios --profile testflight` ve `npx eas-cli submit -p ios --profile testflight` → kullanıcı TestFlight uygulamasından kurar.

Derleme bulutta yapılır (Mac gerekmez), 10-30 dakika sürer; arka planda çalıştır ve o sırada başka işe devam et. Komutların ayrıntısı, ilk girişte sorulanlar ve sık çıkan hatalar `references/magazaya-cikis.md` içinde. Kabukta değişiklik gerekiyorsa önce `references/kabuk.md` dosyasını oku.

Telefonda bakılacaklar: açılış, dokunma hedefleri, çentik ve alt çubuk, oyunu kapatıp açınca kaydın durması, uygulamayı arka plana atıp dönünce zamanın doğru ilerlemesi, reklam ödülünün gelmesi.

### 5. Para

`references/para-kazanma.md` dosyasını oku. Varsayılan model: oyun ücretsiz, oyuncunun **kendi isteğiyle** izlediği ödüllü reklamlar, istenirse seyrek ekran arası reklam ve "reklamları kaldır" satın alması. Reklamı oyuncuya dayatan oyun kötü yorum alır ve silinir; ödüllü reklam ise oyuncunun teşekkür ettiği tek reklam türüdür. Kullanıcı reklam ya da satış istemiyorsa ilgili bölümü kabuktan çıkar (nasıl yapılacağı `references/kabuk.md` içinde); gizlilik beyanları da sadeleşir.

### 6. Mağaza

iOS için `references/magazaya-cikis.md`, Android için `references/google-play.md`. Sıra kabaca: gerçek reklam kimlikleri → gizlilik ve destek sayfalarını yayınla → ikon ve ekran görüntüleri (`scripts/goruntu.js`) → mağaza metinleri → `node <skill>/scripts/yayin-oncesi.js` (unutulanları yakalar; hata varsa derleme alma) → production derlemesi → gönderim → mağaza formları → incelemeye gönder.

İncelemeye göndermek, fiyat belirlemek, sürümü yayına almak gibi **geri alınması zor ya da dışarıya dönük adımlardan önce** kullanıcıya ne olacağını söyle ve onayını al. Kullanıcının hesabında onun adına form dolduruyorsan (tarayıcı araçlarıyla) her formu göndermeden önce özetle.

Mağaza beyanlarında (gizlilik formu, yaş derecelendirmesi, veri güvenliği) yalnızca oyunun gerçekten yaptığını yaz. Eksik beyan reddedilme ve kaldırılma nedenidir; "sorun çıkmasın" diye olmayan şeyi işaretlemek de aynı ölçüde yanlıştır.

### 7. Yayın sonrası

Oyunun yayında olup olmadığını `node <skill>/scripts/magaza-kontrol.js` söyler (proje klasöründe çalıştır). Güncelleme döngüsü, yorumlara bakma, reklam gelirinin başlaması için yapılacaklar (`app-ads.txt`, AdMob'da mağaza kaydına bağlama) `references/magazaya-cikis.md` dosyasının son bölümünde.

## Betikler

| Betik | Ne yapar |
|---|---|
| `scripts/yeni-oyun.js` | Yeni proje kurar (Expo iskeleti + paketler + şablon) |
| `scripts/goruntu.js` | Bir sayfanın tam ölçülü resmini çeker: mağaza ekran görüntüsü, ikon, Play kapak görseli; kendi işini gözle denetlemek için de bunu kullan |
| `scripts/yayin-oncesi.js` | Gönderimden önce kontrol: test reklam kimliği, bayat `game.js`, yer tutucular, ikon, metin uzunlukları |
| `scripts/magaza-kontrol.js` | Oyun App Store ve Google Play'de yayında mı |

Hepsi yalnızca Node.js ister; `goruntu.js` ayrıca bilgisayardaki Chrome ya da Edge'i kullanır.

## Değişmeyen birkaç kural

Bunların her biri yayındaki bir oyunda oyuncunun ilerlemesini silen ya da gönderimi reddettiren hatalardan çıkmıştır:

- **`game/index.html` değiştiyse derlemeden önce `npm run game`.** Uygulamaya giren `game.js`'tir; unutulursa derlemede eski oyun çıkar ve yarım saat boşa gider.
- **Kayıt anahtarları yayından sonra değişmez** (`App.js` → `saveKey`, oyun sayfasındaki `KEY`). Kayıt biçimi değişecekse sürüm numarasını artır ve eski kaydı yenisine çeviren adımı yaz; eski kaydı okuyamayan güncelleme bütün oyuncuları sıfırlar.
- **İncelemeye yalnızca `production` profili gider.** `testflight` ve `apk` profilleri test reklamı gösterir; mağazadaki oyunda test reklamı gelir getirmez ve reklam ağının kurallarına aykırıdır. Tersine, geliştirirken gerçek reklama kendin tıklama: AdMob hesabı kapatılabilir.
- **Zaman saatle hesaplanır, kare sayısıyla değil.** Telefon uygulamayı arka planda dondurur; "son görülme" zamanından bugüne geçen süre üzerinden ilerlet, üst sınır koy, saat geri alınmışsa ödül verme.
- **Oyun sayfası internetten dosya çekmez.** Yazı tipi, resim, ses sayfanın içindedir; yoksa internetsiz açılışta oyun bozuk görünür ve inceleme ekibi bunu dener.
