# Google Play'e çıkış

Aynı proje Android'e de gider; fark hesap koşullarında, reklam kimliklerinde ve mağaza formlarındadır. Derleme komutları ve genel düzen için `magazaya-cikis.md`. Play Console'un menü adları ve koşulları sık değişir; uymayan bir şey görürsen güncel sayfaya güven.

## Baştan bilinmesi gerekenler

- **Hesap:** play.google.com/console, bir kerelik 25 $. Kimlik (ve bazen adres) doğrulaması ister; onay günler sürebilir.
- **Yeni kişisel hesaplarda kapalı test şartı:** Google, yeni açılan *kişisel* geliştirici hesaplarının üretime (herkese açık yayına) geçmeden önce en az 12 test kullanıcısıyla 14 gün kesintisiz kapalı test yürütmesini ister. Kuruluş (şirket) hesaplarında bu şart yoktur. Kullanıcının hesabı kişiselse bunu **ilk gün** söyle: test kullanıcılarını (arkadaş, aile; her biri Google hesabıyla katılıp oyunu kurmalı) bulmak ve 14 günü beklemek takvimin en uzun kalemidir. Güncel sayıyı Play Console'da doğrula.
- **Android reklam kimlikleri ayrıdır:** AdMob'da Android için ayrı uygulama ve ayrı reklam birimleri açılır (`para-kazanma.md`). `app.json` → `androidAppId` ve `App.js` → `CONFIG.rewarded.android` / `interstitial.android` doldurulmadan mağaza derlemesi alma; `yayin-oncesi.js android` bunu yakalar.
- **İlk yükleme elle yapılır:** Google, bir uygulamanın ilk dosyasının Play Console'dan elle yüklenmesini ister; `eas submit` ancak ondan sonra çalışır.
- **Paket adı** (`android.package`) ilk yüklemeden sonra değişmez.

## Sıra

1. AdMob Android kimliklerini gir → `node <skill>/scripts/yayin-oncesi.js android`
2. `npm run game` → `npx eas-cli build -p android --profile production` → çıkan `.aab` dosyasını indir. İmza anahtarını EAS üretir ve saklar; Play tarafında "Play Uygulama İmzalama"yı kabul et.
3. Play Console → **Uygulama oluştur:** ad, varsayılan dil, "Oyun", "Ücretsiz" (ücretsizden ücretliye sonradan dönülemez).
4. **Uygulama içeriği** formlarını doldur (aşağıda).
5. **Mağaza girişi:** metinler ve görseller (aşağıda).
6. **Test → Kapalı test** (kişisel hesapta zorunlu; şirket hesabında da ilk yükleme için iyi bir duraktır): sürüm oluştur, `.aab` yükle, test kullanıcılarının e-postalarını ekle, katılım bağlantısını paylaş.
7. Satın alma varsa: derleme yüklendikten sonra ürünleri aç (`para-kazanma.md`), lisans testi hesabıyla dene.
8. Koşullar tamamlanınca **Üretim** sürümü oluştur (aynı derleme terfi ettirilebilir), ülkeleri seç, **incelemeye gönder**. Kullanıcının onayını al. İlk inceleme birkaç gün sürebilir.
9. Sonraki sürümler: `npx eas-cli submit -p android --profile production --latest` (bunun için Play Console'da bir hizmet hesabı anahtarı oluşturulup EAS'a verilir; Expo belgelerindeki adımları izle) ya da `.aab` dosyasını elle yüklemeye devam et.

## Uygulama içeriği formları

Hepsini oyunun gerçeğine göre cevapla:

- **Gizlilik politikası:** yayınlanmış adres (iOS ile aynı sayfa).
- **Reklamlar:** uygulama reklam içeriyor mu → AdMob varsa evet.
- **Uygulama erişimi:** giriş gerekmiyorsa "tüm işlevler kısıtlama olmadan kullanılabilir".
- **İçerik derecelendirmesi:** anket (şiddet, kumar benzetimi, kullanıcılar arası iletişim vb.). Sohbet varsa "kullanıcılar etkileşime girebilir" işaretlenir.
- **Hedef kitle:** yaş grupları. 13 yaş altını seçmek aile politikalarını (çok daha sıkı reklam ve veri kuralları) devreye sokar; oyun çocuklara özel değilse 13+ seç.
- **Veri güvenliği:** App Store'daki gizlilik formunun karşılığı. Reklamsız ve çevrimdışı oyunda "veri toplanmıyor". AdMob varsa: yaklaşık konum, cihaz ya da diğer kimlikler, uygulama etkileşimleri, tanılama (çökme, performans); amaç reklamcılık (ve analiz); veriler aktarım sırasında şifrelenir. Çevrimiçi özellik varsa oyuncu kimliği, kullanıcı içeriği ve "kullanıcı veri silme isteyebilir mi" sorusunu da gerçeğe göre cevapla.
- **Reklam kimliği:** AdMob varsa uygulama reklam kimliğini kullanır → evet, amaç reklamcılık.
- Devlet uygulaması, finans, sağlık, haber soruları → hayır.

## Mağaza girişi

| Alan | Sınır |
|---|---|
| Uygulama adı | 30 karakter |
| Kısa açıklama | 80 karakter |
| Tam açıklama | 4000 karakter (App Store açıklaması uyarlanır) |
| Uygulama ikonu | 512×512 PNG → `goruntu.js … --boyut play-ikon` |
| Öne çıkan görsel | 1024×500 → `--boyut play-kapak` (oyunun adı ve en güçlü görseli; kenarlara önemli şey koyma) |
| Telefon ekran görüntüleri | En az 2 (oyunlar için daha fazlası önerilir); 16:9 ya da 9:16 → `--boyut android-dikey` / `android-yatay` |

Play'de anahtar kelime alanı yoktur; arama, ad ve açıklama metninden beslenir. Aranan kelimeleri açıklamada doğal biçimde geçir, kelime yığma.

## Android'e özgü teknik noktalar

- **Geri tuşu:** Android'in geri hareketi uygulamayı kapatır. Oyunda açık bir pencere varken geri basılınca pencerenin kapanması beklenir; gerekiyorsa kabukta `BackHandler` ile yakalayıp oyuna bir mesaj ilet.
- **Yazı girişi:** `Alert.prompt` Android'de yoktur; oyun kendi giriş kutusunu gösterir. Klavye açılınca ekranın kaymadığını dene.
- **Kenar boşlukları:** kabuk `--st --sr --sb --sl` değişkenlerini doldurur; sayfa bunları kullanmalı (şablonda hazır).
- **Cihaz çeşitliliği:** çok dar (360 px) ve çok uzun ekranlarda dene; eski ve yavaş telefonlarda ağır animasyonlardan kaçın.
- **Web görünümü** telefondaki sistem bileşenine bağlıdır; çok yeni CSS/JS özelliklerine yaslanma.
- **Hedef API düzeyi:** Google her yıl asgari hedef düzeyi yükseltir; güncel Expo sürümü bunu karşılar. Eski bir projeyi güncellerken Expo'yu da yükselt.
