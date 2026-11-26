# Oyun tasarımı: fikirden bir sayfalık tanıma

Amaç, kullanıcının kafasındaki bulanık fikri, kodlamaya başlanabilecek ve ilk sürümde bitirilebilecek bir tanıma çevirmek.

## Kullanıcıyla konuşma

Teknik soru sorma. Şunları öğren (bildiklerini tekrar sorma, bilmediğini tahmin edip onaylat):

1. **Oyuncu ne yapıyor?** Tek cümle, fiille: "Yük ilanı seçiyor, TIR'ını yola çıkarıyor, parasını topluyor."
2. **Tema ve ton:** Nerede geçiyor, ciddi mi şakacı mı? Kullanıcının iyi bildiği bir dünya (mesleği, memleketi, hobisi) en güçlü temadır: ayrıntılar gerçek olur ve o dünyayı bilen oyuncu bunu hemen fark eder.
3. **Kim oynayacak, ne zaman?** Otobüste iki dakika mı, akşam yarım saat mi? Bu, oturum uzunluğunu ve ekran yönünü belirler.
4. **Sevdiği oyunlar:** Hangi oyunun neresini seviyor? Kopyalamak için değil, zevkini anlamak için.
5. **Para:** Reklam olsun mu, satış olsun mu, yoksa tamamen ücretsiz ve reklamsız mı?

## Bu kalıba uyan türler

İyi uyanlar: işletme / tycoon, idle (kendi kendine kazanan), bulmaca, kelime, kart, sıra tabanlı strateji, simülasyon, bilgi yarışması, metin macerası, eşleştirme.
Uymayanlar: hızlı refleks isteyen aksiyon, platform, yarış, 3B, çok oyunculu gerçek zamanlı dövüş. Kullanıcı bunlardan birini isterse fikrin özünü koruyup kalıba çek: "yarış" yerine "yarış takımı yöneticisi", "savaş" yerine "sıra tabanlı ordu kurma".

## Oyunu ayakta tutan üç döngü

**Çekirdek döngü (saniyeler-dakikalar):** Oyuncunun en sık yaptığı şey. Karar içermeli: iki seçenekten hangisi daha kârlı, riski alayım mı? Karar yoksa oyuncu yalnızca düğmeye basar ve sıkılır. Bu döngü tek başına keyifli olmadan başka hiçbir şey ekleme.

**İlerleme döngüsü (dakikalar-saatler):** Kazanılanla ne alınır ve aldığın şey oyunu nasıl değiştirir? En iyi yükseltmeler sayıyı büyütmekle kalmaz, yeni bir karar ya da yeni bir ekran açar (yeni şehir, yeni araç türü, yeni müşteri tipi). Oyuncunun önünde her zaman görünür bir "sıradaki hedef" olsun.

**Geri dönüş döngüsü (günler):** Oyuncu yarın neden açsın? Yokken biriken kazanç, günlük görev, giriş serisi, belli saatte açılan etkinlik. Bunlar dürüst olmalı: oyuncuya bir şey verir, gelmezse elindekini almaz. Ceza ile geri çağırmak (bekleyen şeyin bozulması, serinin acımasızca sıfırlanması) kısa vadede işe yarar, sonra oyunu sildirir.

Uzun ömür için bir **yeniden başlama** katmanı düşünülebilir (ilerlemeyi kalıcı bir bonus karşılığında sıfırlama); ilk sürümde şart değil.

## İlk beş dakika

Mağazadan indiren oyuncunun çoğu ilk oturumda karar verir. Bu yüzden:

- İlk dokunuş 10 saniye içinde olsun; açılışta ad sorma, hesap açtırma, uzun yazı okutma.
- Öğretme, yaptır: ilk işi oyuncuya elinden tutarak yaptır ("şuna dokun"), sonra bırak. Bir seferde tek yeni kavram.
- İlk dakikada bir kazanım, ilk beş dakikada görünür bir büyüme (ilk yükseltme, ilk yeni ekran) yaşat.
- İzinleri (bildirim) anlamı oluşunca iste: oyuncunun bekleyecek bir şeyi olduğunda.
- Reklamı ilk dakikalarda gösterme.

## Sayılar ve denge

- Fiyatlar üstel artar (her alımda ×1,15 – ×1,25), kazanç daha yavaş artar; böylece her yeni hedef bir öncekinden biraz daha uzun sürer. Çarpanları tek bir tabloda tut ki ayar kolay olsun.
- Kaba hedef: ilk yükseltme 30 saniyede, ilk yeni içerik 3-5 dakikada, ilk "duvar" (oyuncunun beklemesi ya da akıllıca oynaması gereken yer) 20-30 dakikada.
- Dengeyi tahminle bırakma: çekirdek fonksiyonları Node ile çalıştırıp "en iyi oynayan oyuncu 10 dakikada, 1 saatte, 1 günde nereye varır" diye hesapla; saçma hızlı ya da imkânsız yavaş noktaları bul.
- Yokken kazanca üst sınır koy (ör. 8 saat). Sınırsız birikim dengeyi bozar; sınır ayrıca oyuncuya günde iki kez girmek için neden verir.
- Büyük sayıları kısalt (1,25 Mn); oyuncunun gözü basamak saymasın.

## His

Küçük ayrıntılar oyunu "gerçek" yapar ve ucuzdur: dokunuşta hafif titreşim ve kısa bir ses, sayının sayarak artması, kazanınca küçük bir kutlama, düğmenin basılınca küçülmesi. Her eylemin anında görünür bir karşılığı olsun.

## Bir sayfalık tanım

Kullanıcıya şu biçimde sun ve onayını al; sonra `BENIOKU.md` içine koy:

```
Ad (geçici):
Bir cümleyle:
Oyuncu ne yapıyor (çekirdek döngü):
Ne kazanıyor, neye harcıyor (ilerleme):
Neden yarın geri geliyor:
Tema, ton, görsel dil (renkler, his):
Ekran yönü ve tipik oturum:
İlk sürümde OLAN ekranlar (en fazla 4-5):
İlk sürümde OLMAYAN, sonraya kalanlar:
Para modeli:
```

"Olmayanlar" satırı önemlidir: kullanıcının heyecanla saydığı her özelliği reddetmeden sonraya koymanın yolu budur. İlk sürüm çekirdek döngü + bir ilerleme katmanı + bir geri dönüş nedeni kadar olsun. Çevrimiçi özellikler (sıralama, sohbet) sunucu, moderasyon ve ek mağaza beyanları getirir; ilk sürüme koyma.
