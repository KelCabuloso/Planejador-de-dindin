self.addEventListener('push', event => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch(_) {
    payload = { title: 'DinDin', body: event.data.text() };
  }
  const title = payload.title || 'DinDin';
  const targetMonth = payload.month || '';
  const url = targetMonth
    ? `./?month=${encodeURIComponent(targetMonth)}`
    : (payload.url || './');

  const options = {
    body: payload.body || 'Você tem pendências financeiras para conferir.',
    tag: payload.tag || 'dindin-reminder',
    renotify: false,
    data: { url }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList){
        if ('focus' in client){
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
