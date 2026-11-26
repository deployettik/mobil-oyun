// game/index.html dosyasını game.js'e çevirir; böylece oyunun tamamı uygulamanın içinde gider (sunucu yok, internetsiz çalışır).
// game/index.html her değiştiğinde çalıştır: npm run game
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'game', 'index.html'), 'utf8');
fs.writeFileSync(path.join(__dirname, '..', 'game.js'), '// scripts/build-game.js tarafından game/index.html dosyasından ÜRETİLDİ. Elle düzenleme.\nexport default ' + JSON.stringify(html) + ';\n');
console.log('game.js yazıldı:', Math.round(html.length / 1024) + ' KB');
