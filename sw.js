// Panel kapalıyken gelen bildirimi gösterir. Sayfa saklamaz, panel her zaman güncel açılır.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
let sira = Promise.resolve();  // aynı anda gelenler birbirini ezmesin
self.addEventListener('push', e => { sira = sira.then(() => goster(e.data)).catch(() => goster(null)); e.waitUntil(sira); });
async function goster(veri) {
  let m = {};
  try { m = veri.json(); } catch {}
  const ortak = { icon: 'simge-192.png', lang: 'tr' };
  if (m.tur === 'deneme') return self.registration.showNotification('Bildirimler açık', { ...ortak, tag: 'deneme', body: 'Bu telefona bildirim geliyor.' });
  if (m.tur !== 'yeni' && m.tur !== 'kesildi') return self.registration.showNotification('Kurban Takip', { ...ortak, tag: 'genel', body: 'Listede değişiklik var.' });
  // Bakılmamış bildirim varsa yenisi onunla birleşir: "3 yeni kurban"
  const eski = (await self.registration.getNotifications({ tag: m.tur }))[0]?.data, adlar = [m.ad, ...(eski?.adlar || [])], n = adlar.length, simdi = Date.now();
  const baslik = m.tur === 'yeni' ? (n > 1 ? n + ' yeni kurban' : 'Yeni kurban') : (n > 1 ? n + ' kurban kesildi' : 'Kurban kesildi');
  const govde = n > 1 ? adlar.slice(0, 5).join('\n') + (n > 5 ? `\nve ${n - 5} kişi daha` : '') : m.ad + '\n' + m.niyet;
  // Arka arkaya eklenenlerde telefon bir kez çalar
  return self.registration.showNotification(baslik, { ...ortak, tag: m.tur, body: govde, renotify: !!eski && simdi - eski.son > 60000, data: { adlar, son: simdi } });
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const acik = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.url.startsWith(self.registration.scope));
    return acik ? acik.focus() : self.clients.openWindow('./');
  })());
});
