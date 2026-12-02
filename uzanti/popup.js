import { getSettings, getState, formatHMS, formatHM, miladiMetin, hicriMetin } from './lib.js';
import { el } from './ui.js';

const $ = (id) => document.getElementById(id);

// ---------------- Sekmeler ----------------
const MODULLER = {
  kible: () => import('./kible.js'),
  takvim: () => import('./takvim.js'),
  dua: () => import('./dua.js'),
  zikir: () => import('./zikirEsma.js'),
  kuran: () => import('./kuranSekme.js'),
  ayar: () => import('./ayarlar.js'),
};
const baslatilan = new Set();

function sekmeAc(ad) {
  for (const b of document.querySelectorAll('.sekme-btn')) {
    b.classList.toggle('aktif', b.dataset.sekme === ad);
  }
  for (const s of document.querySelectorAll('section.icerik')) {
    s.hidden = s.id !== `sekme-${ad}`;
  }
  window.scrollTo(0, 0);
  if (ad === 'vakit') return;
  if (ad !== 'ayar' && baslatilan.has(ad)) return;
  baslatilan.add(ad);
  const kap = $(`sekme-${ad}`);
  MODULLER[ad]()
    .then((m) => m.baslat(kap))
    .catch((e) => {
      baslatilan.delete(ad);
      kap.replaceChildren(el('div', { class: 'hata', text: 'Bu bölüm yüklenemedi: ' + e.message }));
    });
}

for (const b of document.querySelectorAll('.sekme-btn')) {
  b.addEventListener('click', () => sekmeAc(b.dataset.sekme));
}
document.addEventListener('sekme-ac', (e) => sekmeAc(e.detail));
document.addEventListener('ayarlar-degisti', () => {
  baslatilan.clear();
  yukle();
});

// ---------------- Vakit sekmesi ----------------
let durum = null;
let calisiyor = false;
let tekrarIstendi = false;

function hataGoster(mesaj) {
  const h = $('hata');
  h.textContent = mesaj;
  h.hidden = !mesaj;
}

async function yukle() {
  // Yükleme sürerken yeni istek gelirse (örn. ayar değişti) yok sayılmaz, bitince bir kez daha çalışır.
  if (calisiyor) {
    tekrarIstendi = true;
    return;
  }
  calisiyor = true;
  try {
    const ayarlar = await getSettings();
    $('konum').textContent = ayarlar.coords ? '📍 Konumum (GPS)' : ayarlar.address;
    durum = await getState(new Date(), ayarlar);
    hataGoster('');
    listeCiz();
    saniyeGuncelle();
  } catch (e) {
    durum = null;
    hataGoster(e.message + ' Ayarlardan konumu düzeltip tekrar deneyin.');
  } finally {
    calisiyor = false;
    if (tekrarIstendi) {
      tekrarIstendi = false;
      yukle();
    }
  }
}

function ayniVakit(a, b) {
  return a.key === b.key && a.date.getTime() === b.date.getTime();
}

function listeCiz() {
  const ul = $('vakitler');
  ul.replaceChildren();
  for (const v of durum.list) {
    const li = el('li', {}, el('span', { text: v.ad }), el('span', { class: 'saat', text: formatHM(v.date) }));
    if (ayniVakit(v, durum.current)) li.classList.add('aktif');
    if (ayniVakit(v, durum.next)) li.classList.add('sonraki');
    ul.append(li);
  }
  $('hicri').textContent = hicriMetin(durum.hijri);
  $('miladi').textContent = miladiMetin(durum.now);
  $('suanki').textContent = `Şu an: ${durum.current.ad} vakti`;
  $('sonraki').textContent = `${durum.next.ad} · ${formatHM(durum.next.date)}`;
}

function saniyeGuncelle() {
  if (!durum) return;
  const simdi = new Date();
  if (simdi >= durum.next.date) {
    yukle();
    return;
  }
  $('kalan').textContent = formatHMS(durum.next.date - simdi);
}

setInterval(saniyeGuncelle, 1000);

// ---------------- Ezan çalıyorsa sustur düğmesi ----------------
// Ezan arka planda (ezan.html) çalınır; burada yalnızca durumu gösterip susturma isteği gönderilir.
chrome.runtime.sendMessage({ type: 'ezan-durum' }).then((r) => {
  if (r && r.caliyor) $('ezanCubugu').hidden = false;
}).catch(() => {});
$('ezanBtn').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'ezan-dur' }).catch(() => {});
  $('ezanCubugu').hidden = true;
});

function gununKartlari() {
  import('./gunun.js')
    .then((m) => m.baslat($('gunun')))
    .catch(() => {});
}

// Açılırken vakitler bir kez yüklenir; bildirim ve ezan kontrolü arka planda yapılır.
yukle().then(gununKartlari);
