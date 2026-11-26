# mobil-oyun

Claude Code için bir skill: kod bilmeyen birinin oyun fikrini App Store ve Google Play'de yayında bir telefon oyununa kadar götürür.

Oyun tek dosyalık bir web sayfası olarak yazılır, Expo kabuğuyla telefona gömülür ve buluttan derlenir; Mac ve oyun motoru gerekmez. Menü, kart, harita ve sayı üzerine kurulu oyunlar (tycoon, idle, bulmaca, kelime, strateji) için uygundur; hızlı aksiyon ve 3B için değildir.

## Kurulum

```
git clone https://github.com/deployettik/mobil-oyun.git ~/.claude/skills/mobil-oyun
```

Windows'ta hedef klasör `%USERPROFILE%\.claude\skills\mobil-oyun`. Sonra Claude Code'u yeniden başlat ve "bir telefon oyunu yapmak istiyorum" de.

Gerekenler: Node.js (LTS) ve ekran görüntüsü betiği için Chrome ya da Edge. Mağazaya çıkmak için ayrıca Expo, Apple Developer ve/veya Google Play hesapları.

## İçinde ne var

| | |
|---|---|
| `SKILL.md` | Ana akış: fikir → kurulum → oyun → telefonda deneme → para → mağaza → yayın sonrası |
| `references/` | Oyun tasarımı, oyun sayfası, telefon kabuğu, reklam ve satın alma, App Store, Google Play, çevrimiçi özellikler |
| `assets/sablon/` | Başlangıç projesi: kabuk, küçük bir örnek oyun, gizlilik ve destek sayfaları, mağaza metinleri |
| `scripts/yeni-oyun.js` | Yeni proje kurar |
| `scripts/goruntu.js` | Mağaza ölçüsünde ekran görüntüsü, ikon ve kapak görseli üretir |
| `scripts/yayin-oncesi.js` | Gönderimden önce unutulanları yakalar (test reklam kimliği, bayat derleme, yer tutucular) |
| `scripts/magaza-kontrol.js` | Oyun mağazalarda yayında mı diye bakar |

## Durum

Yayınlanmış bir oyunun yolundan çıkarıldı. Betikler denendi; şablondan kurulan projeyle baştan sona bir mağaza gönderimi henüz denenmedi. Mağaza kuralları, ücretler ve ekran ölçüleri değişir; rehberlerdeki sayıları başlangıç noktası sayın.
