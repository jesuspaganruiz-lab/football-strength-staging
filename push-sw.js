// Las rutas se resuelven contra el alcance del service worker para admitir una ruta base.
self.addEventListener('push', event => {
  let payload;
  try { payload = event.data?.json(); } catch { return; }
  if (!payload || !['training', 'weekly'].includes(payload.kind)) return;
  event.waitUntil(self.registration.showNotification('Football Strength', {
    body: payload.kind === 'weekly' ? 'Tu resumen semanal está listo.' : 'Tienes una sesión prevista hoy.',
    icon: new URL('icon-192.png', self.registration.scope).href,
    tag: 'fs-' + payload.kind,
    data: { path: payload.kind === 'weekly' ? '#progreso' : '#hoy' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const path = event.notification.data?.path === '#progreso' ? '#progreso' : '#hoy';
    const target = new URL(path, self.registration.scope).href;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const windowClient = windows.find(client => client.url.startsWith(self.registration.scope));
    if (windowClient) {
      await windowClient.navigate(target);
      return windowClient.focus();
    }
    return self.clients.openWindow(target);
  })());
});
