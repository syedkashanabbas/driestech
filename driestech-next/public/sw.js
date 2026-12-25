/* DriesTech has no service worker. This file only removes one left behind by another project that ran on the
 * same address (for example localhost:3000), because it would answer our requests from its own cache.
 * It deletes no saved data. Nothing on this site registers it. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.registration.unregister();
      // reload tabs the old worker was controlling, so they get this site's own files
      const tabs = await self.clients.matchAll({ type: 'window' });
      await Promise.all(
        tabs.map((tab) => {
          const url = new URL(tab.url);
          return tab.navigate(url.pathname === '/offline' ? '/' : tab.url).catch(() => undefined);
        }),
      );
    })(),
  );
});
