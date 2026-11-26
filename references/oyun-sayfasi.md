# Oyun sayfası: `game/index.html`

Oyunun tamamı bu tek dosyadadır. Şablondaki başlangıç oyunu (`assets/sablon/game/index.html`) aşağıdaki kalıpların hepsini küçük ölçekte gösterir; yeni oyunu yazarken onu oku ve aynı iskeleti büyüt.

İçindekiler: dosyanın düzeni · durum ve çizim · kayıt · zaman · telefon köprüsü · dokunmatik ekran ve yerleşim · görsel, yazı tipi, ses · tanıtım kipi · sınama · var olan oyunu taşımak

## Dosyanın düzeni

```
<style>   görünüm: renkler ve ölçüler :root değişkenlerinde
<div id="app">
<script>
  OYUN VERİSİ    tablolar: fiyatlar, çarpanlar, metinler (denge buradan ayarlanır)
  ÇEKİRDEK       ekrandan bağımsız kurallar: saf fonksiyonlar (durum alır, sonuç verir)
  ARAYÜZ         if (typeof document !== 'undefined') (function(){ … })();
                 kayıt, köprü, çizim, dokunuşlar, başlangıç
```

Çekirdeği arayüzden ayırmak süs değildir: çekirdek fonksiyonları Node ile çalıştırıp dengeyi sınamanı sağlar (aşağıda "Sınama") ve oyun büyüdükçe bir kuralı değiştirirken ekran kodunda kaybolmanı önler.

Çerçeve (React, Phaser vb.) ve derleme adımı kullanma. Düz HTML/CSS/JS tek dosyada kalır, çift tıklayınca açılır ve bu tür oyunlar için fazlasıyla yeter.

## Durum ve çizim

- Oyunun bütün durumu tek bir nesnededir (`S`). Kaydetmek = bu nesneyi yazmak; geri yüklemek = okumak. Durumun dışında kalıcı bilgi tutma.
- Ekran durumdan üretilir: `render()` `S`'e bakıp HTML'i kurar. Bir düğmeye basılınca durum değişir, sonra `render()` çağrılır. Ekranı elle yamalamak (şu yazıyı değiştir, şu kutuyu gizle) büyüdükçe tutarsızlık üretir.
- Dokunuşlar tek dinleyiciyle alınır: her düğme `data-a="eylem"` taşır, dinleyici eyleme göre dallanır. `render()` HTML'i yeniden kurduğu için düğmelere tek tek dinleyici bağlamak işe yaramaz.
- Saniyede birkaç kez değişen şeyler (para sayacı, geri sayım, ilerleme çubuğu) için bütün ekranı yeniden kurma; yalnızca o öğelerin yazısını güncelle. Yoksa oyuncu basarken düğme yenilenir ve dokunuş kaybolur, kaydırma konumu sıfırlanır.
- Birden çok ekran varsa `S.screen` hangisinin açık olduğunu tutar; `render()` ona göre ilgili ekranı çizer.

## Kayıt

- `S.v` kayıt biçiminin sürümüdür. Biçim değiştiğinde (alan eklendi, yapı değişti) sürümü artır ve `migrate()` içine eski kaydı yenisine çeviren adımı ekle. Yayındaki oyuncuların kaydı eski biçimdedir; okunamayan kayıt = sıfırlanan oyuncu = bir yıldızlı yorum.
- `KEY` (localStorage anahtarı) yayından sonra değişmez.
- Her anlamlı eylemden sonra ve düzenli aralıkla kaydet; sayfa gizlenirken (`visibilitychange`) hemen kaydet. Telefon arka plandaki uygulamayı haber vermeden kapatabilir.
- Kayıt iki yere gider: sayfanın `localStorage`'ı ve kabuğa mesajla telefonun kalıcı deposu. Kabuk açılışta kaydı sayfaya geri koyar. İkincisi şarttır: iOS, web görünümünün deposunu yer açmak için silebilir.
- Kabuğa giden kayıt mesajını biriktir (şablonda 1,2 sn); her dokunuşta yüzlerce KB yazmak telefonu yorar.
- Bozuk kayıt oyunu çökertmemeli: okuma `try/catch` içinde, başarısızsa yeni oyun.

## Zaman

Telefon, öne gelmeyen uygulamayı dondurur; zamanlayıcılar durur. Bu yüzden ilerleme sayaçla değil saatle hesaplanır:

- Her adımda "şimdi − son adım" kadar ilerlet. Uzun aralar için ayrı bir "yokken ne oldu" hesabı yap (`S.seen` üzerinden) ve oyuncuya dönüşte göster: bu ekran oyunun en sevilen anlarından biridir ve ödüllü reklam için doğal bir yerdir ("iki katını al").
- Üst sınır koy; negatif süreyi (saat geri alınmış) sıfır say. Saatle oynayan oyuncu yalnızca kendi tek kişilik oyununu bozar; bunun için karmaşık önlem alma, ama aynı süreyi iki kez ödetme.
- Süren işleri (yoldaki araç, üretimdeki ürün) "bitiş zamanı" olarak sakla, "kalan süre" olarak değil; uygulama kapalıyken de doğru kalır.

## Telefon köprüsü

`const NATIVE = !!window.ReactNativeWebView;` uygulamanın içinde olup olmadığını söyler. Her telefon özelliği için tarayıcıda çalışan bir yedek yaz (reklam yerine kısa bir bekleme, titreşim yerine `navigator.vibrate`), böylece oyunun tamamı tarayıcıda denenebilir. Mesajların tam listesi `references/kabuk.md` içinde. En sık kullanılanlar:

| Oyun ister | Kabuk cevaplar |
|---|---|
| `{t:'save', k, v, n}` kaydı ve hatırlatma listesini yaz | — |
| `{t:'ad', id}` ödüllü reklam göster | `window.__adDone(id, izlendiMi)` |
| `{t:'buzz', ms}` titreşim | — |
| `{t:'review'}` mağaza puanı iste | — |

Ödülü yalnızca `__adDone(id, true)` gelince ver. Reklam hazır değilse oyuncuya söyle ve oyunu kilitleme.

## Dokunmatik ekran ve yerleşim

- Dokunma hedefi en az 44×44 px; önemli düğmeler başparmağın ulaştığı alt yarıda.
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">` ve gövdede kenar boşlukları: `padding: max(env(safe-area-inset-top), var(--st))` … Çentik, yuvarlak köşe ve alt çubuğun altına düğme koyma. iOS `env()` değerlerini kendisi verir; Android'de kabuk `--st --sr --sb --sl` değişkenlerini doldurur.
- Metin seçimini, uzun basma menüsünü, dokunma parlamasını ve esnek kaydırmayı kapat (şablondaki `body` kuralları). Bunlar açıkken oyun "web sitesi" gibi hisseder.
- `touch-action: manipulation` çift dokunma gecikmesini kaldırır. `:hover` ile iş yapma; telefonda yoktur.
- Ölçüleri küçük telefonda (360×640) ve büyükte (440×956) dene; yatay oyunlarda yükseklik çok azdır (≈360-440 px), dikey kaydırma gerektiren uzun listeleri yan yana sütunlara böl.
- Yazı en az 13 px, ana metin 16 px. Türkçe metinler uzundur; düğme yazılarının taşmadığını resim çekip gör.
- `alert`, `confirm`, `prompt` kullanma; oyunun kendi penceresini çiz. Yazı girişi gerekiyorsa (oyuncu adı) iOS'ta kabuğun `ask` mesajını, Android'de sayfadaki kendi giriş kutunu kullan.
- Dışarıya bağlantı verme; kabuk sayfadan çıkışı engeller.

## Görsel, yazı tipi, ses

Hiçbir şey internetten yüklenmez; hepsi dosyanın içindedir.

- **Görsel dil:** CSS (renk, gölge, geçiş), satır içi SVG çizimler ve emoji ile çok şey yapılır; resim dosyası çoğu zaman gerekmez. Oyuna bir kimlik ver: 4-6 renklik bir palet ve tek bir fikir (bir gişe ekranı, bir defter, bir harita masası). Renkleri `:root` değişkenlerinde tut.
- **Emoji** hızlıdır ama her telefonda farklı çizilir; ana görsel öğeler (ikon, kahraman nesne) için SVG çiz.
- **Yazı tipi:** sistem yazı tipi sorunsuzdur. Özel yazı tipi istenirse açık lisanslı (SIL OFL) bir tipi alt küme olarak base64 ile `@font-face` içine göm ve lisansını yorumda belirt. Türkçe harflerin (ç ğ ı İ ö ş ü) tipte bulunduğunu doğrula.
- **Ses:** kısa efektleri WebAudio ile anında üret (şablondaki `sfx`); dosya gerekmez. Sesi kapatma düğmesi koy. iOS'ta ses ancak ilk dokunuştan sonra çalar.
- **Resim gerekirse:** küçük tut, base64 ile göm. Kullanıcının hakkına sahip olmadığı görsel, müzik ve marka kullanma.

## Tanıtım kipi

Mağaza ekran görüntüleri oyunun dolu, ilerlemiş hâlini göstermelidir. Bunun için sayfaya bir kapı koy: `index.html?demo=1` zengin bir örnek durumla açılır ve hiçbir şey kaydetmez; `&ekran=harita` gibi bir sorguyla hangi ekranın açılacağı seçilir. `goruntu.js` bu adresle doğrudan mağaza ölçüsünde resim çeker. Geliştirirken de işe yarar: oyunun 3. saatindeki ekranı görmek için 3 saat oynamak gerekmez.

## Sınama

- **Gözle:** `node <skill>/scripts/goruntu.js "game/index.html?demo=1" <scratch>/bak.png --boyut iphone-dikey` (yatay oyun için `iphone-yatay`), sonra resmi oku. Her yeni ekrandan sonra yap.
- **Kuralları:** çekirdek saf fonksiyon olduğu için dosyadaki `<script>` içeriğini Node'da çalıştırıp (arayüz bölümü `typeof document` kontrolüyle kendini atlar) fonksiyonları çağırabilirsin: bir saatlik oyunu benzet, kazanç eğrisine bak.
- **Etkileşimi:** tarayıcı araçların varsa sayfayı açıp tıklayarak dene ve konsol hatalarına bak.
- **Kayıt geçişini:** biçimi değiştirdiysen eski bir kaydı `localStorage`'a koyup sayfanın onu doğru açtığını gör.

## Var olan oyunu taşımak

Kullanıcının elinde tarayıcıda çalışan bir HTML oyunu varsa:

1. Tek dosya hâline getir: harici betik, stil, yazı tipi ve resimleri içine göm.
2. Kayıt varsa `save` mesajını ekle (kayıt bölümü); yoksa durumu tek nesnede toplayıp kayıt ekle.
3. Viewport etiketini, kenar boşluklarını ve dokunmatik kurallarını uygula; fare ve klavyeye bağlı kontrolleri dokunmaya çevir.
4. Zamanı saate bağla.
5. `alert/confirm/prompt` ve dış bağlantıları temizle.
6. `npm run game`, telefonda dene.
