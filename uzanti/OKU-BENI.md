# Vakit – Chrome uzantısı

Telefon uygulamasıyla (kök klasör) aynı kodu kullanır. Simgeye basınca uygulama yeni sekmede açılır.

## Kurulum
1. Bu depoyu indir: **Code ▸ Download ZIP**, sonra zip'e sağ tıklayıp **Tümünü ayıkla**. (Ya da `git clone https://github.com/sdtyldz00/vakit`.)
2. Chrome'da `chrome://extensions` aç, sağ üstten **Geliştirici modu**'nu aç.
3. **Paketlenmemiş öğe yükle** ▸ ayıklanan klasörün içindeki **`uzanti`** klasörünü seç (içinde `manifest.json` görünmeli).

## Güncelleme
- `git clone` ile kurduysan: `git pull`, sonra `chrome://extensions` sayfasında Vakit kartındaki yenile (⟳) düğmesine bas.
- ZIP ile kurduysan: yeni zip'i indirip aynı klasörün üzerine ayıkla, sonra yenile düğmesine bas.

## Bilmen gerekenler
- Ezan ve bildirim, uygulama bir sekmede açıkken çalışır. Sekme kapalıyken çalmaz.
- Ayarların bu uzantıya özeldir; telefon uygulamasıyla paylaşılmaz.
- Telefon uygulamasındaki dosyalar değişirse `uzanti` klasöründeki kopyalar elle güncellenmelidir (`manifest.json` ve `background.js` hariç aynı dosyalardır).
