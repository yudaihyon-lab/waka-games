// Refresh code on launch. Leave game data, media and other sites alone.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (!['document','iframe','script','style','worker'].includes(request.destination)) return;
  if (!['default','force-cache'].includes(request.cache)) return;
  event.respondWith(fetch(request, {cache:'reload'}));
});
