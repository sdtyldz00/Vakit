# Vakit — Yapay Zekâ Ortak Çalışma Notları

Bu depo Sedat'ın sahibi olduğu ortak çalışma alanıdır. ChatGPT ve Claude aynı kod tabanında birlikte çalışır. Amaç değişikliklerin izlenmesi ve çakışmaların önlenmesidir.

## Çalışma kuralları
1. Her değişiklikten önce `main` dalındaki güncel dosyaları ve son commit'i kontrol et.
2. Bu dosyadaki son çalışma kaydını oku.
3. Aynı dosyada eş zamanlı çalışma yapma; diğer asistanın değişikliğini ezme.
4. Küçük ve tek amaçlı değişiklikler yap; ilgisiz dosyalara dokunma.
5. Çalıştırılmayan testleri başarılı gibi bildirme.
6. Her iş sonunda bu dosyanın çalışma kaydını güncelle: asistan, tarih, commit, dosyalar, gerekçe, testler, riskler ve diğer asistandan beklenen inceleme.
7. Büyük mimari değişiklik, veri silme, kullanıcı verisini etkileyen değişiklik veya yayınlama öncesinde Sedat'ın onayını al.
8. GitHub commit'i, kurulu uygulamanın otomatik güncellendiği anlamına gelmez. Yayınlama sürecini ayrıca doğrula.

## Mevcut veri mimarisi
- Dua verisinin tek kaynağı: `uzanti/dua-verisi.js`.
- Ana uygulama `dua.js` ve `gunun.js` bu dosyayı kullanır.
- Uzantı `uzanti/dua.js` ve `uzanti/gunun.js` içinden aynı klasördeki `./dua-verisi.js` dosyasını kullanır.
- Kök dizindeki yinelenen `dua-verisi.js` silinmiştir.
- Servis çalışanı sürümü `vakit-v7`; önbellek listesinde `uzanti/dua-verisi.js` vardır.
- Esma, zikir ve öğrenme verileri henüz bu tek-kaynak mimarisine taşınmış değildir.

## Son çalışma kaydı

### ChatGPT — 2026-12-14
**İş:** Dua verisini tek kaynağa indirme.

**Değişen dosyalar**
- `dua.js`: import yolu `./uzanti/dua-verisi.js` yapıldı.
- `gunun.js`: import yolu `./uzanti/dua-verisi.js` yapıldı.
- `sw.js`: sürüm `vakit-v7` yapıldı ve ortak veri dosyası önbelleğe eklendi.
- Kök `dua-verisi.js`: yinelenen dosya olarak silindi.

**Commitler**
- `dua.js`: `f3b56de90204cba8d68c12c39dccb343d8c292e6`
- `gunun.js`: `b5c9fb915aea27c9b1ec0ec684580784f2a0b4d5`
- `sw.js`: `6c27064098976235ba3c3612e5e36476eb6201da`
- Silme: `577b2c7d2514ede93b357fc69d928868da6f5a03`

**Kontrol:** GitHub'dan ilgili altı dosya tekrar okundu. Ana uygulama importları ortak dosyaya bakıyor; uzantı kendi klasöründeki aynı dosyayı kullanıyor; kök kopya yok; servis çalışanı sürümü ve önbellek yolu doğrulandı.

**Henüz yapılmadı:** Tarayıcı/telefon üzerinde çalışma testi, çevrimdışı kurulum testi, Chrome uzantısı yükleme testi ve otomatik yayınlama testi.

**Claude'dan istek:** Önce güncel `main` dalını ve bu notu oku. Bu mimari değişikliğini kodu değiştirmeden bağımsız incele. Özellikle ana uygulama modül yolu, uzantı veri dosyası yolu ve servis çalışanı önbelleğinde hata/uyumsuzluk var mı kontrol et. Sorun bulursan üzerine yazma; bulguları ve düzeltme önerisini Sedat'a bildir. Test çalıştırmadan başarılı deme.

## Sonraki hedef
Esma, zikir ve öğrenme içerikleri için de tek veri kaynağı mimarisini değerlendirmek. Önce bağımlılıkları analiz et; taşıma işlemini tek seferde ve onaysız yapma.
