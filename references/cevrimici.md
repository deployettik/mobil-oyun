# Çevrimiçi özellikler: sıralama, etkinlik, sohbet

İlk sürümde yok sayılabilir; oyun tek başına oynanır hâlde yayınlandıktan sonra eklenmesi önerilir. Çevrimiçi özellik üç kalıcı yük getirir: çalışır durumda tutulacak bir sunucu, hileyle uğraşma ve (oyuncular birbirine yazı gösterebiliyorsa) moderasyon. Kullanıcıya bunları eklemeden önce söyle.

## İlkeler

- **Çevrimiçi kısım isteğe bağlıdır.** Sunucu kapalıyken, internet yokken oyun aynen oynanır; çevrimiçi ekran "bağlanılamadı" der, o kadar.
- **Hesap yok.** İlk katılımda telefonda rastgele bir oyuncu kimliği ve gizli bir anahtar üretilir, kayıtta saklanır. E-posta, parola, kişisel bilgi toplanmaz; gizlilik beyanı sade kalır. Bedeli: telefon değişince çevrimiçi kimlik taşınmaz; bunu kabul et ya da sonradan bir "taşıma kodu" ekle.
- **Sunucu küçük tutulur.** Tek dosyalık, bağımlılıksız bir Node.js sunucusu ve tek bir JSON dosyası binlerce oyuncuya yeter. Küçük bir sanal sunucuda, bir süreç yöneticisiyle (pm2) ve önünde HTTPS sonlandıran bir web sunucusuyla (nginx/Caddy) çalışır. Veri dosyasının düzenli yedeğini al.
- **Oyun sayfası sunucuyla `fetch` ile konuşur**; adres sayfada tek bir sabittir. Kabuğun gezinme kısıtı `fetch` isteklerini etkilemez.
- Sunucu adresi, klasörü, yeniden başlatma komutu `BENIOKU.md`'ye yazılır. Sunucu parolaları yazılmaz.

## Hile

Oyun telefonda çalışır; oyuncu kaydını düzenleyebilir ve sunucu her hamleyi göremez. Her hamleyi sunucuda doğrulamak tek kişilik bir oyun için fazla pahalıdır. İşe yarayan yaklaşım: **sunucu, geçen gerçek sürede oyunun kendi formülleriyle mümkün olandan fazlasını kabul etmez.**

- İki eşitleme arasında geçen süreyi sunucunun kendi saatiyle ölç.
- Oyuncunun o sürede kazanabileceği en yüksek miktarı oyunun formüllerinden hesapla (cömert bir payla; dürüst oyuncu asla takılmamalı).
- Bildirilen değer bunu aşıyorsa sıralamaya kabul edilen üst sınırı yaz. Başkalarına gösterilen her şey ve oyuncular arası her aktarım bu kabul edilmiş sayılar üzerinden yürür; böylece düzenlenmiş kayıt yalnızca hilecinin kendi oyununu etkiler.
- Açıkça imkânsız bildirimleri tekrarlayan hesabı sessizce işaretle: kendini sıralamada görmeye devam eder, başkaları onu görmez. Haber vermek, hileciyi yeni hesap açmaya iter.
- Yeni hesabın getirebileceği başlangıç değerine sınır koy; oyuncular arası aktarımlara hesap yaşı, asgari oynama ve tutar sınırı koy (yoksa sahte hesaplarla para taşınır).
- Elle müdahale için küçük bir yönetim komutu yaz (şüphelileri listele, gizle, geri al).

Mükemmel olmaz; sabırlı bir hileci sınırın içinde kalabilir. Amaç sıralamanın ilk bakışta saçma görünmemesidir.

## Oyuncuların birbirine gösterdiği yazılar

Takma ad, şirket adı, sohbet mesajı gibi her şey "kullanıcı içeriği"dir ve iki mağaza da bunun için önlem şart koşar. Sohbet koymadan önce gerçekten gerekli mi diye düşün; hazır ifadelerle iletişim (emoji, seçmeli cümleler) aynı sosyalliği moderasyonsuz verir.

Serbest yazı varsa gerekenler:

1. **Kurallar** ilk kullanımda gösterilir ve onaylatılır.
2. **Süzgeç:** küfür ve hakaret yıldızlanır ya da reddedilir (sunucuda; harf tekrarı ve Türkçe karakter oyunlarına karşı sadeleştirerek karşılaştır). Bağlantı, e-posta ve telefon numarası yazdırılmaz.
3. **Şikâyet:** her mesaj ve her ad bildirilebilir.
4. **Engelleme:** oyuncu bir başkasını engelleyebilir; engellediğinin yazılarını görmez.
5. **Otomatik önlem:** birkaç şikâyet alan mesaj gizlenir; mesajları tekrar tekrar gizlenen oyuncu bir süre yazamaz.
6. **İnsan denetimi:** şikâyetlere 24 saat içinde bakılır. Bunun için yönetim komutları (şikâyetleri listele, mesaj sil, sustur, uygunsuz adı değiştir) ve günde bir kez bakma alışkanlığı gerekir. Bu yükü kullanıcı taşıyacaktır; açıkça söyle.
7. **İletişim adresi** gizlilik/destek sayfasında bulunur.
8. Sunucuda yalnızca son mesajlar tutulur (ör. oda başına 100).

## Mağaza beyanlarına ekler

- **App Store – Uygulama Gizliliği:** Kullanıcı kimliği (rastgele oyuncu kimliği) · Kullanıcı içeriği → Oyun içeriği (ad, sıralama verileri) ve Diğer kullanıcı içeriği (sohbet). Amaç "Uygulama işlevselliği"; takip için kullanılmıyor.
- **App Store – yaş derecelendirmesi:** mesajlaşma/sohbet ve kullanıcı içeriği soruları "evet" (yaş sınırını yükseltir).
- **İnceleme notu:** sohbetin nerede olduğunu ve önlemleri yaz: "Sohbet … ekranında. Mesajlar süzülür, bildirilebilir, kullanıcılar engellenebilir; şikâyetler 24 saat içinde incelenir."
- **Google Play:** içerik derecelendirmesinde kullanıcı etkileşimi; veri güvenliğinde toplanan veriler ve veri silme talebi yolu.
- **Gizlilik sayfası:** çevrimiçi kısımda neyin sunucuya gittiğini, kime gösterildiğini ve ne kadar tutulduğunu anlatan bir bölüm.

## Etkinlikler ve canlılık

- Belirli saatlerde açılan etkinlikler geri dönüş nedeni üretir; saatleri sunucu saatine ve oyuncuların saat dilimine göre kur.
- Az oyunculu ilk günlerde sıralama ve pazar boş görünmesin diye bilgisayar yönetimli rakipler eklenebilir. Bunları gerçek oyuncu gibi sunma ("firma" olarak göster, "oyuncu" olarak değil).
- Oyuncular arası gerçek para değeri taşıyan hiçbir şey kurma (bahis, nakde çevrilebilir ödül); bu, kumar düzenlemelerine girer.
