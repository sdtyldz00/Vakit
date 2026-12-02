# Vakit – Chrome uzantısı

Telefon uygulamasından (kök klasör) ayrı, gerçek bir Chrome uzantısıdır.

- Araç çubuğundaki simgenin üstünde sonraki vakte kalan süre yazar (örn. `2:14` ya da `45dk`). Üzerine gelince hangi vakit olduğu görünür.
- Simgeye basınca açılır pencere çıkar: vakitler, kıble, takvim, dua, zikir, Kur'an, ayarlar.
- Vakit girince bildirim gelir, istenirse ezan çalar. Pencere kapalıyken de çalışır.
- Simgede kırmızı `!` varsa vakitler alınamamıştır (internet ya da konum adı). Simgenin üzerine gelince nedeni yazar.

## Kurulum
1. Bu depoyu indir: **Code ▸ Download ZIP**, zip'e sağ tıkla ▸ **Tümünü ayıkla**. (Ya da `git clone https://github.com/sdtyldz00/vakit`.)
2. Chrome'da `chrome://extensions` aç, sağ üstten **Geliştirici modu**'nu aç.
3. **Paketlenmemiş öğe yükle** ▸ ayıklanan klasörün içindeki **`uzanti`** klasörünü seç (içinde `manifest.json` görünmeli).
4. Puzzle simgesinden Vakit'i sabitle.

Klasörü kurulumdan sonra silme ya da taşıma; Chrome uzantıyı bu klasörden okur. Kalıcı bir yere koy (örn. `C:\Vakit`).

## Güncelleme
- `git clone` ile kurduysan: `git pull`, sonra `chrome://extensions` sayfasında Vakit kartındaki yenile (⟳) düğmesine bas.
- ZIP ile kurduysan: yeni zip'i aynı klasörün üzerine ayıkla, sonra yenile düğmesine bas.

## Ezan sesi
Ayarlar ▸ Ezan sesi bölümünden kendi ses dosyanı yükle. Dosya yalnızca bu bilgisayarda kalır.

## Bilmen gerekenler
- Chrome tamamen kapalıyken bildirim ve ezan çalmaz. Chrome açıkken (pencere küçültülmüş olsa da) çalışır.
- Ayarların bu uzantıya özeldir; telefon uygulamasıyla paylaşılmaz.
- Vakit verisi için internet gerekir. Bugünün vakitleri bir kez alınınca önbelleğe yazılır.
- Telefon uygulamasındaki ortak dosyalar (`lib.js`, `kuran.js` vb.) değişirse bu klasördeki kopyalar elle güncellenmelidir.
