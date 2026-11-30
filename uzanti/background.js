// Araç çubuğundaki Vakit simgesine basınca uygulamayı sekmede açar.
// Zaten açıksa yeni sekme açmaz, o sekmeye geçer.
chrome.action.onClicked.addListener(async () => {
  const adres = chrome.runtime.getURL('index.html');
  const sekmeler = await chrome.tabs.query({ url: adres });
  if (sekmeler.length > 0) {
    await chrome.tabs.update(sekmeler[0].id, { active: true });
    await chrome.windows.update(sekmeler[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: adres });
  }
});
