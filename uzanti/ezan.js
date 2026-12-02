// Ekransız (offscreen) sayfa: ezan sesini çalar. Ses dosyası kullanıcının yüklediği, yerel IndexedDB'dedir.
import { sesGetir } from './ses.js';

let ses = null;
let adres = null;

function durdur() {
  if (ses) { ses.pause(); ses = null; }
  if (adres) { URL.revokeObjectURL(adres); adres = null; }
}

function bitti() {
  durdur();
  chrome.runtime.sendMessage({ type: 'ezan-bitti' }).catch(() => {});
}

chrome.runtime.onMessage.addListener((m, gonderen) => {
  if (gonderen.id !== chrome.runtime.id || !m || m.target !== 'ezan' || m.type !== 'ezan-cal') return;
  (async () => {
    const blob = await sesGetir();
    if (!(blob instanceof Blob) || !blob.type.startsWith('audio/')) { bitti(); return; }
    durdur();
    adres = URL.createObjectURL(blob);
    ses = new Audio(adres);
    ses.volume = Math.min(1, Math.max(0, Number(m.ses) || 0.8));
    ses.addEventListener('ended', bitti);
    ses.addEventListener('error', bitti);
    try { await ses.play(); } catch { bitti(); }
  })();
});
