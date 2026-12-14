// Duaların sesli okunuşu.
// - Kur'an ayeti olan dualar (kaynak: "Furkân 74"): gerçek kıraat kaydı (Mishary Alafasy, cdn.islamic.network), ayet ayet çalınır.
// - Hadis duaları: kayıtlı kıraat kaynağı yoktur; cihazın Arapça konuşma sesi varsa o kullanılır (makine sesi, tecvit yok).
import { guvenliJson } from './guvenlik.js';

const API = 'https://api.alquran.cloud/v1';

// Her surenin ayet sayısı (toplam 6236). Ayetin genel numarası ses adresi için gerekir.
const AYET_SAYISI = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227,
  93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96,
  29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17,
  19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

const anahtar = (t) => String(t).toLocaleLowerCase('tr').replace(/[’'`]/g, '').trim();

// Dua kaynaklarında geçen sure adları (kaynak metnindeki yazımıyla).
const SURELER = Object.fromEntries(
  Object.entries({
    'Bakara': 2, 'Âl-i İmrân': 3, "A'râf": 7, 'İbrâhîm': 14, 'İsrâ': 17, 'Kehf': 18, 'Tâhâ': 20, 'Enbiyâ': 21,
    'Furkân': 25, 'Kasas': 28, 'Zuhruf': 43, 'Ahkâf': 46,
  }).map(([ad, no]) => [anahtar(ad), no]),
);

// Duanın kaynağı bir ayetse (ör. "Tâhâ 25-28", "Bakara 201; Buhârî") {sure, bas, son} döndürür, değilse null.
export function ayetAraligi(d) {
  const m = /^(.+?)\s(\d+)(?:-(\d+))?(?=$|[;\s(])/.exec(String((d && d.kaynak) || ''));
  if (!m) return null;
  const sure = SURELER[anahtar(m[1])];
  if (!sure) return null;
  const bas = Number(m[2]);
  const son = Number(m[3] || m[2]);
  if (bas < 1 || son < bas || son > AYET_SAYISI[sure - 1]) return null;
  return { sure, bas, son };
}

function genelNo(sure, ayet) {
  let toplam = 0;
  for (let i = 0; i < sure - 1; i++) toplam += AYET_SAYISI[i];
  return toplam + ayet;
}

// Ses adresini biz kurarız (API'den gelen adrese güvenmeyiz); ayet numarası 1-6236 olmalı.
function sesAdresi(no) {
  if (!Number.isInteger(no) || no < 1 || no > 6236) return null;
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${no}.mp3`;
}

// Harekeleri, uzatma işaretlerini ve boşlukları atıp elif biçimlerini birleştirir; metinleri karşılaştırmak için.
const harfler = (t) =>
  String(t)
    .replace(/[ـً-ٰٟۖ-ۭ\s]/g, '')
    .replace(/[ٱإأآ]/g, 'ا')
    .replace(/ى/g, 'ي');

const tamOnbellek = new Map();

// Duanın Arapça metni, ayet(ler)in tamamına eşit mi? Bilinemezse (ağ hatası vb.) null.
async function ayetinTamamiMi(d, a) {
  const k = `${d.id}`;
  if (tamOnbellek.has(k)) return tamOnbellek.get(k);
  try {
    const j = await guvenliJson(`${API}/surah/${a.sure}/quran-simple`);
    const ayetler = j && j.data && j.data.ayahs;
    if (!Array.isArray(ayetler)) return null;
    const metin = ayetler
      .filter((x) => Number(x.numberInSurah) >= a.bas && Number(x.numberInSurah) <= a.son)
      .map((x) => String(x.text ?? ''))
      .join(' ');
    const sonuc = harfler(metin) === harfler(d.ar);
    tamOnbellek.set(k, sonuc);
    return sonuc;
  } catch {
    return null;
  }
}

const NOT_KIRAAT = 'Kur’an kıraati · Mishary Alafasy';
const NOT_KISMI = `${NOT_KIRAAT}. Kayıtta ayetin tamamı okunur; dua ayetin bir bölümü olabilir.`;
const NOT_MAKINE =
  'Cihazın Arapça sesi okuyor (makine sesi): telaffuz ve tecvit hatalı olabilir. Ezber için kıraat dinleyin ya da bir hocadan öğrenin.';
const NOT_SES_YOK =
  'Bu cihazda Arapça ses yok. iPhone’da Ayarlar ▸ Erişilebilirlik ▸ Okunan İçerik ▸ Sesler ▸ Arapça yolundan indirebilirsiniz.';

let aktif = null;

function sesleriBekle() {
  const hazir = () => speechSynthesis.getVoices();
  if (hazir().length) return Promise.resolve(hazir());
  return new Promise((coz) => {
    const bitir = () => { speechSynthesis.removeEventListener('voiceschanged', bitir); coz(hazir()); };
    speechSynthesis.addEventListener('voiceschanged', bitir);
    setTimeout(bitir, 1500);
  });
}

// Duayı çalar. Bu fonksiyon tıklama olayının içinde (aynı anda) çağrılmalı; telefon tarayıcıları aksi halde sesi engeller.
// geri.not(metin): küçük bilgi satırı, geri.bitti(): ses bitti ya da durdu.
export function duaSesiniCal(d, geri) {
  if (aktif) aktif.dur();
  let bitmis = false;
  let sesEl = null;
  let konusma = false;

  const oturum = { dur: () => son() };
  aktif = oturum;

  function son(mesaj) {
    if (bitmis) return;
    bitmis = true;
    if (sesEl) { sesEl.pause(); sesEl.removeAttribute('src'); }
    if (konusma && 'speechSynthesis' in window) speechSynthesis.cancel();
    if (aktif === oturum) aktif = null;
    if (mesaj !== undefined) geri.not(mesaj);
    geri.bitti();
  }

  const aralik = ayetAraligi(d);
  if (aralik) {
    const liste = [];
    for (let n = aralik.bas; n <= aralik.son; n++) liste.push(genelNo(aralik.sure, n));
    let i = 0;
    sesEl = new Audio();
    const sonraki = () => {
      if (bitmis) return;
      const adres = i < liste.length ? sesAdresi(liste[i++]) : null;
      if (!adres) { son(); return; }
      sesEl.src = adres;
      sesEl.play().catch(() => son('Ses çalınamadı. İnternet bağlantınızı kontrol edin.'));
    };
    sesEl.addEventListener('ended', sonraki);
    sesEl.addEventListener('error', () => { if (!bitmis) son('Ses yüklenemedi. İnternet bağlantınızı kontrol edin.'); });
    geri.not(NOT_KIRAAT);
    sonraki();
    ayetinTamamiMi(d, aralik).then((tam) => { if (!bitmis && tam !== true) geri.not(NOT_KISMI); });
    return oturum;
  }

  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    son('Bu cihazda sesli okuma desteklenmiyor.');
    return oturum;
  }
  konusma = true;
  sesleriBekle().then((sesler) => {
    if (bitmis) return;
    const ses = sesler.find((v) => /^ar([-_]|$)/i.test(v.lang));
    if (!ses) { son(NOT_SES_YOK); return; }
    const u = new SpeechSynthesisUtterance(d.ar);
    u.voice = ses;
    u.lang = ses.lang;
    u.rate = 0.8;
    u.onend = () => son();
    u.onerror = () => son('Ses çalınamadı.');
    geri.not(NOT_MAKINE);
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
  return oturum;
}
