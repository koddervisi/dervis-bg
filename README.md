# Derviş BG — Ücretsiz, Sunucusuz HD Arka Plan Silici

![Derviş BG Kapak](assets/cover.png)

> **Canlı Kullan (Kurulum Gerektirmez):** https://koddervisi.github.io/dervis-bg/

Bulanık ve düşük çözünürlüklü önizleme verip tam HD indirmek için kredi veya ayda $15 abonelik isteyen arka plan silme sitelerine karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, üyeliksiz, filigransız ve açık kaynak (0 TL)** HD arka plan silme stüdyosu.

## Neden Derviş BG?

- **%100 Cihaz İçi Yapay Zeka (`@imgly/background-removal`):** Ürün veya portre fotoğrafın hiçbir dış sunucuya yüklenmez; arka plan tamamen kendi tarayıcında (WASM/WebGPU) orijinal çözünürlükte temizlenir.
- **İnteraktif Öncesi / Sonrası Sürgüsü:** Tek hamlede orijinal fotoğraf ile şeffaf/yeni arka planlı sonucu canlı karşılaştır; dilersen tek tıkla **Sadece Sonuç** moduna geç.
- **Canlı Arka Plan Stüdyosu:**
  - Şeffaf alfa kanalı (dama tahtası)
  - Hazır e-ticaret beyazı, stüdyo renk paleti ve özel renk seçici
  - 6 adet profesyonel stüdyo gradyanı
  - Özel arka plan fotoğrafı yükleme ve arka plan bulanıklığı (blur/bokeh)
- **İnce Ayarlar:** Ürün/portre alt gölgesi (Drop Shadow), kenar yumuşatma (Feather `0–4 px`) ve görsel ölçek/konum kontrolü.
- **Tam Çözünürlük & 0 Filigran:** Orijinal piksel boyutunda **HD PNG (Şeffaf)**, **JPG**, **WebP** indir veya tek tıkla panoya kopyala.
- **Hızlı Başlangıç:** Sürükle-bırak, dosya seçici, `Ctrl+V` panodan yapıştırma ve 3 hazır HD demo görseli.

## Bilgisayarında Nasıl Çalıştırırsın?

Gereksinim: **Node.js 18+**

```bash
# 1. Repoyu indir
git clone https://github.com/koddervisi/dervis-bg.git
cd dervis-bg

# 2. Bağımlılıkları kur
npm install

# 3. Geliştirme sunucusunu başlat
npm run dev
```

Terminalde görünen yerel adresi (varsayılan: `http://localhost:5173`) tarayıcında açman yeterli.

## Derleme ve Test

```bash
# Birim testlerini çalıştır
npm test

# Production paketi üret (dist/)
npm run build

# Üretilen paketi yerel önizle
npm run preview
```

## Lisans

MIT — dilediğin gibi kullan, değiştir ve paylaş.
