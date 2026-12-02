// Arka plan: simgede kalan süre, vakit girince bildirim ve ezan.
// Servis çalışanı uyuyabilir; bu yüzden her şey alarmlarla tetiklenir ve durum chrome.storage'da tutulur.
import { getSettings, getState, formatHM } from './lib.js';

const DAKIKA_ALARMI = 'vakit-dakika';
const VAKIT_ALARMI = 'vakit-an';

const pad = (n) => String(n).padStart(2, '0');

function rozetMetni(kalanMs) {
  const dk = Math.max(0, Math.ceil(kalanMs / 60000));
  if (dk >= 60) return `${Math.floor(dk / 60)}:${pad(dk % 60)}`;
  return `${dk}dk`;
}

function sureYazisi(kalanMs) {
  const dk = Math.max(0, Math.ceil(kalanMs / 60000));
  const sa = Math.floor(dk / 60);
  const d = dk % 60;
  return sa > 0 ? `${sa} sa ${d} dk` : `${d} dk`;
}

async function rozetYaz(metin, renk, baslik) {
  await chrome.action.setBadgeText({ text: metin });
  await chrome.action.setBadgeBackgroundColor({ color: renk });
  try {
    await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  } catch {
    // eski Chrome sürümlerinde yok
  }
  await chrome.action.setTitle({ title: baslik });
}

async function bildirimGoster(baslik, mesaj, kimlik) {
  try {
    await chrome.notifications.create(kimlik, {
      type: 'basic',
      iconUrl: 'icons/128.png',
      title: baslik,
      message: mesaj,
      priority: 2,
    });
  } catch {
    // bildirim izni kapalı olabilir
  }
}

async function ezanHazirla() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: 'ezan.html',
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Vakit girince ezan sesini çalmak',
  });
}

async function ezanCal(seviye) {
  try {
    await ezanHazirla();
    await chrome.runtime.sendMessage({ target: 'ezan', type: 'ezan-cal', ses: seviye });
  } catch {
    // ses dosyası yoksa ya da çalınamazsa sessiz geç
  }
}

async function ezanKapat() {
  try {
    if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument();
  } catch {
    // zaten kapalı
  }
}

// Vakit az önce girdiyse bildirim ve ezan; aynı vakit için bir kez.
async function vakitKontrol(st, ayarlar) {
  const c = st.current;
  if (st.now - c.date > 2 * 60000) return;
  const isaret = `${c.key}|${c.date.getTime()}`;
  const { sonBildirim } = await chrome.storage.local.get('sonBildirim');
  if (sonBildirim === isaret) return;
  await chrome.storage.local.set({ sonBildirim: isaret });

  if (ayarlar.notify[c.key]) {
    const baslik = c.key === 'gunes' ? 'Güneş doğdu' : `${c.ad} vakti girdi`;
    const mesaj = c.key === 'gunes' ? 'Sabah namazı vakti çıktı.' : `Saat ${formatHM(c.date)}`;
    await bildirimGoster(baslik, mesaj, `vakit-${isaret}`);
  }
  if (ayarlar.ezan.vakitler[c.key]) await ezanCal(ayarlar.ezan.ses);
}

let calisiyor = false;
async function guncelle() {
  if (calisiyor) return;
  calisiyor = true;
  try {
    const ayarlar = await getSettings();
    const st = await getState(new Date(), ayarlar);
    const kalan = st.next.date - st.now;
    await rozetYaz(
      rozetMetni(kalan),
      '#1b6b4a',
      `${st.next.ad} vaktine ${sureYazisi(kalan)} · ${formatHM(st.next.date)}`,
    );
    // Sıradaki vakte tam anında bir alarm: bildirim dakika beklemeden gelsin.
    await chrome.alarms.create(VAKIT_ALARMI, { when: st.next.date.getTime() + 1000 });
    await vakitKontrol(st, ayarlar);
  } catch (e) {
    await rozetYaz('!', '#b3261e', `Vakitler alınamadı: ${e && e.message ? e.message : 'bilinmeyen hata'}`);
  } finally {
    calisiyor = false;
  }
}

async function alarmlariKur() {
  const a = await chrome.alarms.get(DAKIKA_ALARMI);
  if (!a) await chrome.alarms.create(DAKIKA_ALARMI, { periodInMinutes: 1, delayInMinutes: 1 });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === DAKIKA_ALARMI || alarm.name === VAKIT_ALARMI) guncelle();
});
chrome.runtime.onInstalled.addListener(() => { alarmlariKur(); guncelle(); });
chrome.runtime.onStartup.addListener(() => { alarmlariKur(); guncelle(); });
// Ayarlar (konum, ofset vb.) değişince rozet hemen yenilensin.
chrome.storage.onChanged.addListener((degisim, alan) => {
  if (alan === 'local' && degisim.ayarlar) guncelle();
});

chrome.runtime.onMessage.addListener((m, gonderen, yanit) => {
  if (!m || typeof m.type !== 'string' || m.target === 'ezan') return false;
  if (gonderen.id !== chrome.runtime.id) return false;
  if (m.type === 'yenile') {
    guncelle();
  } else if (m.type === 'ezan-dur' || m.type === 'ezan-bitti') {
    ezanKapat();
  } else if (m.type === 'ezan-durum') {
    chrome.offscreen.hasDocument().then((v) => yanit({ caliyor: v }), () => yanit({ caliyor: false }));
    return true;
  }
  return false;
});

// Servis çalışanı her uyandığında alarmların kurulu olduğundan emin ol.
alarmlariKur();
