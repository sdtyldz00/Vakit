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


## Sesli dua çalışması — araştırma ve uygulama kararı (ChatGPT, 2026-12-14)

**Kullanıcı talebi:** Dua kartındaki Dinle düğmesi, telefonun metin-okuma sesini kullanmadan Arapça aslın gerçek okuyucu kaydını çalsın. Sesler uygulamaya gömülü olsun ve çevrimdışı çalışsın. Kullanıcı Mishary Alafasy'yi tercih etti; daha iyi/lisansı uygun kaynaklar da araştırılsın.

**Güncel kod incelemesi (main):**
- Son commit 56adbeb790f0c5acff4d6b1b536c5bb93fbd444a; main dalı doğrulandı.
- dua.js ve uzanti/dua.js aynı veri kümesinden besleniyor ancak iki ayrı duaSes.js uygulaması bulunuyor.
- Her iki duaSes.js dosyası, Kur'an kaynaklı dua kayıtlarını cdn.islamic.network üzerinden Mishary Alafasy olarak internetten çalıyor; diğer dualarda speechSynthesis cihaz Arapça sesine düşüyor.
- sw.js açıklaması da API ve ses isteklerinin ağdan gittiğini söylüyor. Mevcut kayıtlar gömülü/çevrimdışı değil.

**Araştırma sonucu:**
- OpenDua'nın resmî indirme sayfası, 267 girişlik veri kümesi ve 249 MP3 içeren 60,2 MB ses arşivi yayımladığını belirtiyor. Seslerin okuyucusu Muhammad Jumah; 230 okunabilir girişe ait kayıt var.
- Resmî ses lisansı kayıtların CC BY 4.0 olduğunu, uygulamaya çevrimdışı gömülmesini ve ticari kullanımı izinli kıldığını belirtiyor. Atıf zorunlu: “Recitation by Muhammad Jumah for OpenDua.” Lisans bağlantısı ve Hisn al-Muslim kaynak atfı da dağıtıma eklenmeli.
- Resmî atıf metni: OpenDua dataset v0.0.5 (https://opendua.org), by Ihsan Labs at the Human Development Fund. Based on Hisn al-Muslim by Sa'id ibn Ali ibn Wahf al-Qahtani. OpenDua editorial text, dataset structure and the recitation by Muhammad Jumah are licensed CC BY 4.0. OpenDua makes no ownership claim over the underlying religious texts.
- Kaynaklar: https://opendua.org/downloads/ ; https://opendua.org/licence/audio ; https://opendua.org/licence/data ; https://opendua.org/developers/ . Sürüm sabitlemesi: dataset v0.0.5, audio v0.0.3.
- Mishary Alafasy'nin mevcut cdn.islamic.network kayıtlarını yeniden dağıtma/gömme hakkı bu incelemede doğrulanmadı. Bu kayıtlar lisans/izin netleşmeden depoya kopyalanmamalı. Var olan çevrimiçi ayet oynatımı da bu sebeple henüz kaldırılmamalı; gömülü ve lisanslı kayıtla eşleştirme tamamlanınca geçiş yapılmalı.

**Uygulama ilkeleri:**
1. OpenDua seslerini yalnızca Arapça metni ve kaydın kapsadığı tam recitation eşleşen Vakit dualarına bağla. Başlık veya İngilizce çeviriyle otomatik eşleştirme yapma.
2. Bir OpenDua kaydı birden fazla dua/dua adımını kapsıyorsa ses kaydının kapsamını kullanıcıya doğru göster; eksik/ekli metni yanlış sesle eşleştirme.
3. Eşleşmeyen dualarda TTS'ye sessizce geri düşme; açıkça “Bu dua için doğrulanmış ses kaydı henüz eklenmedi” de.
4. Ana uygulama ve uzantı aynı ses oynatma modülünü mümkün olduğunca ortak kullansın; uygulamanın gerçek dosya yollarına göre tasarla.
5. Ses dosyaları repo içinde yerel varlık olarak paketlenmeli; servis çalışanı bunları zorunlu önbelleğe almalı. Kurulumda eksik kritik dosya varsa kurulumun yarım başarılı görünmesini önle.
6. CC BY 4.0 atıf/lisans metinleri uygulamada ve repo içinde yer almalı. OpenDua'nın endorsement verdiği izlenimi oluşturma.
7. Ses arşivi yaklaşık 60,2 MB olduğundan depo/uygulama boyutunu ve Chrome uzantısı paket boyutu limitlerini incele; gerekiyorsa ayrı, sürümlenmiş indirilebilir uygulama paketi stratejisi öner. Kullanıcının gömülü talebini onaysız çevrimiçi indirmeye çevirme.

**Henüz yapılmadı / engel:** ChatGPT bu oturumdaki GitHub dosya araçlarıyla metin dosyalarını düzenleyebiliyor ancak OpenDua'nın 60,2 MB ZIP arşivini bu çalışma ortamına indirip MP3 ikili dosyalarını depoya yükleyemedi (çalışma ortamının dış ağ DNS erişimi başarısız). Bu nedenle hiçbir MP3 eklenmedi, hiçbir dua-ses eşleşmesi doğrulanmış sayılmıyor ve kodda ses davranışı değiştirilmedi.

**Claude'dan beklenen bağımsız çalışma:** Güncel main ve bu notu oku. Önce OpenDua v0.0.5 / audio v0.0.3 arşivini erişebildiğin bir ortamda indirip içindeki manifest/attribution dosyalarını incele. Vakit'teki 67 dua ile Arapça metin üzerinden birebir eşleşme tablosu hazırla; her eşleşmede OpenDua entry/recording ID, MP3 adı, süre, Vakit dua ID, tam/kısmi eşleşme ve kapsam notu yaz. Hiçbir eşleşmeyi tahmin etme. Alafasy dağıtım lisansını ayrıca doğrula. 60,2 MB ses arşivinin PWA ve Chrome uzantısı paketleme sınırlarına etkisini araştır. Şimdilik duaSes.js, uzanti/duaSes.js, sw.js ve ses varlıklarını değiştirme/yükleme; bulguları Sedat'a raporla ve bu dosyayı güncelle. Aynı dosyalara eşzamanlı dokunma.
