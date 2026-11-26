# Para kazanma: reklam ve uygulama içi satın alma

Kabuk ikisini de hazır getirir; bu dosya nerede, ne kadar ve hangi hesap adımlarıyla kullanılacağını anlatır. Hesap işlemlerini kullanıcı yapar; sen tıklanacak yeri ve çıkan kimliğin nereye yazılacağını söylersin.

## Model seçimi

| Model | Ne zaman |
|---|---|
| Ödüllü reklam | Varsayılan. Oyuncu isteyerek izler, karşılığında oyun içi bir şey alır. |
| + seyrek ekran arası reklam | Oyuncu sayısı arttıkça geliri yükseltir; dozu kaçarsa oyunu sildirir. |
| + "reklamları kaldır" satın alması | Ekran arası reklam varsa mutlaka sun: rahatsız olan oyuncuya çıkış yolu. |
| + oyun parası paketleri | İlerleme hızlandırma. Dengeyi bozmayacak ölçüde. |
| Reklamsız, satışsız | Hobi ya da portföy oyunu; mağaza beyanları en sade hâlini alır. |

Küçük bir oyunun reklam geliri oyuncu sayısıyla orantılıdır ve başlangıçta düşüktür; kullanıcıya gerçekçi beklenti ver. İlk hedef gelir değil, oyunun sevilmesidir.

## Ödüllü reklam nereye konur

Oyuncunun zaten bir şey istediği ana: yokken biriken kazancı ikiye katlama, kısa süreli hız/kazanç artışı, bitmiş bir kaynağı doldurma, başarısız denemede ikinci şans, günlük ödülü büyütme.

- Reklamsız yol her zaman açık kalsın; reklam bir kısayoldur, geçiş ücreti değil.
- Günlük sınır koy (şablonda 15) ve kalan hakkı göster.
- Reklam hazır değilse (`__adDone(id, false)`) bunu söyle; oyunu bekletme.
- Düğmede reklam izleneceği açıkça yazsın (🎬 "Reklam izle, iki katını al"). Sürpriz reklam güveni bitirir ve mağaza kurallarına aykırıdır.

## Ekran arası reklam

Doğal duraklarda göster: ekran değiştirirken, bir bölüm bittiğinde. Oyunun ortasında, dokunuşun üstüne ya da uygulama açılır açılmaz gösterme. Yayındaki örnek oyunun kuralı iyi bir başlangıçtır: ilk 3 dakikada yok, oyuncu oyuna ısınmadan (ör. 15 işlemden önce) yok, öğretici sürerken yok, iki reklam arasında en az 4 dakika. Zamanlamayı oyun tutar (`{t:'inter'}` gönderip göndermemeye o karar verir); `__interDone(true)` gelince son gösterim zamanını kaydeder.

## AdMob kurulumu (kullanıcı yapar)

1. admob.google.com → hesap aç (ödeme bilgileri ve kimlik doğrulama sonra istenir; gelir belli bir eşiği geçince ödenir).
2. **Uygulamalar → Uygulama ekle.** Her platform (iOS, Android) ayrı bir AdMob uygulamasıdır. Çıkan **uygulama kimliği** (`ca-app-pub-…~…`) → `app.json` → `iosAppId` / `androidAppId`.
3. Aynı uygulamada **Reklam birimleri → Ödüllü** (ve istenirse **Geçiş**) oluştur. Çıkan **birim kimliği** (`ca-app-pub-…/…`) → `App.js` → `CONFIG.rewarded` / `CONFIG.interstitial`.
4. **Gizlilik ve mesajlaşma → Avrupa düzenlemeleri** mesajı oluştur ve yayınla. Kabuk bu formu AB / Birleşik Krallık oyuncularına açılışta gösterir; oyun da başlık ekranında "Reklam gizlilik ayarları" düğmesini (`window.__privacyBtn` doğruysa) gösterir.
5. Kimlikleri `BENIOKU.md` içine not et.

Kimlikler uygulamanın içine derlenir; değiştirmek yeni derleme ister.

**Yayından sonra** (gelirin başlaması için): AdMob'da uygulamayı mağaza kaydına bağla ve `app-ads.txt` dosyasını kur. Bu dosya, mağaza kaydındaki geliştirici web sitesinin kökünde durur (`https://site.com/app-ads.txt`) ve içeriğini AdMob verir. Site yoksa gizlilik sayfasının yayınlandığı yer kullanılabilir, yeter ki mağaza kaydındaki web sitesi adresiyle aynı alan adı olsun. Dosyanın gerçekten düz metin olarak açıldığını tarayıcıdan doğrula: tek sayfalık (SPA) siteler olmayan her adrese ana sayfayı döndürür ve dosya "var gibi" görünür. App Store kaydında geliştirici sitesi "Pazarlama URL'si" alanıdır; boşsa AdMob dosyayı arayacak yer bulamaz.

**"Yayınlandı ama reklam çıkmıyor"** yeni oyunlarda beklenen durumdur ve çoğu zaman kod hatası değildir: test derlemesinde test reklamı çalıştıysa kod sağlamdır. AdMob yeni uygulamaya, mağaza kaydına bağlanıp kendi incelemesinden geçene kadar reklam vermez ya da çok az verir; hesapta ödeme/kimlik doğrulaması bekliyorsa da vermez. Sırayla bak: AdMob → Uygulamalar'da uygulamanın durumu (hazır / inceleme gerekiyor) · mağaza bağlantısı · `app-ads.txt` durumu · hesap uyarıları (Politika merkezi, Ödemeler). Bunlar tamamsa birkaç gün bekle; reklamların dolması zaman alır. Bu sürede oyun "reklam hazır değil" demeli ve oynanmaya devam etmelidir.

**Hesabı koruyan kurallar:**
- Kendi gerçek reklamına tıklama, tanıdıklarına tıklatma. Deneme için `testflight` / `apk` profilleri test reklamı gösterir.
- Oyuncuyu reklama tıklamaya teşvik etme; ödül izlemek içindir.
- Çocuklara yönelik oyun reklam açısından ayrı kurallara tabidir; oyunu çocuk kategorisine koyma (yaş derecelendirmesi başka bir şeydir).

Kabuk her isteği **kişiselleştirilmemiş reklam** olarak yapar. Bu sayede iOS'ta takip izni penceresi gerekmez ve gizlilik beyanında "takip için kullanılıyor: hayır" denir. Kişiselleştirilmiş reklam daha çok kazandırabilir ama izin penceresi, ek beyan ve ek reddedilme riski getirir; ilk sürüm için değmez.

## Uygulama içi satın alma

Ürün türleri:
- **Tüketilmeyen** (bir kez alınır, kalıcıdır): reklamları kaldır → `CONFIG.skuNoAds`
- **Tüketilen** (tekrar alınır): para paketi → `CONFIG.skuConsumables`

Ürün kimliği iki mağazada **birebir aynı** açılır; alışılmış biçim `com.yayinci.oyun.urun`.

Oyun tarafı:
- Fiyatı `__iapInfo` ile gelen yazıdan göster; mağaza cevap vermediyse düğme kapalı.
- `{t:'buy', sku}` gönder; tüketilen ürünü `__iapDone(sku, işlemKimliği)` gelince ver ve işlem kimliğini kayıtta sakla (aynı kimlik ikinci kez gelirse verme).
- Tüketilmeyen ürün varsa **"Satın alımları geri yükle"** düğmesi şarttır (`{t:'restore'}`); Apple bunsuz reddeder.
- Reklamsız alındıysa (`noads`) ekran arası reklam gösterme ve ödüllü reklamların ödülünü izletmeden ver.
- Satılan şey açık olsun: ne alındığı, ne kadar. Şans kutusu satıyorsan olasılıkları göstermek zorunludur; ilk oyunda bundan kaçın.

Mağaza tarafı (kullanıcı yapar):
- **App Store Connect:** Önce *İş → Sözleşmeler* altında **Ücretli Uygulamalar** sözleşmesi, banka ve vergi bilgileri tamamlanmalı; bunlar bitmeden ürünler oyuna hiç gelmez (liste boş döner) ve bu, "kod bozuk" sanılan en yaygın durumdur. Sonra uygulama sayfasında *Uygulama İçi Satın Alımlar* → her ürün için kimlik, ad, fiyat, açıklama ve inceleme için bir ekran görüntüsü. İlk ürünler uygulamanın bir sürümüyle **birlikte** incelemeye gönderilir (sürüm sayfasında seçilir).
- **Play Console:** Ürün oluşturabilmek için önce faturalandırma içeren bir derleme yüklenmiş ve ödeme profili kurulmuş olmalı. *Para kazanma → Ürünler → Uygulama içi ürünler.* Denemek için *Lisans testi* listesine kendi Google hesabını ekle.
- Deneme: iOS'ta TestFlight derlemesinde satın alma ücretsiz deneme hesabıyla çalışır; gerçek para çekilmez.

Mağazalar satıştan komisyon alır (küçük geliştiriciler için indirimli oran programları vardır; güncel oran ve başvuru koşullarını mağazanın sayfasından doğrula).

Dijital içerik (oyun parası, reklamsız sürüm) yalnızca mağazanın kendi satın alma sistemiyle satılır; başka ödeme yöntemine yönlendirme reddedilme nedenidir.
