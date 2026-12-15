import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

const pages = ['index', 'team', 'services', 'work', 'about', 'contact', '404'];

// Tiny HTML include: <!--@include name key="value"--> pulls partials/name.html
// and replaces {{key}} tokens, so the sidebar, menu, CTA and footer are real
// HTML in every page (crawlable) but written only once.
function htmlIncludes() {
  const render = (html) =>
    html.replace(/<!--@include\s+([\w-]+)([^>]*)-->/g, (_, name, attrs) => {
      let part = readFileSync(resolve(__dirname, 'partials', `${name}.html`), 'utf8');
      const vars = Object.fromEntries([...attrs.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      part = part.replace(/\{\{(\w+)(?:\|([^}]*))?\}\}/g, (__, k, def) => vars[k] ?? def ?? '');
      return render(part);
    });
  return {
    name: 'html-includes',
    transformIndexHtml: { order: 'pre', handler: render },
    handleHotUpdate({ file, server }) {
      if (file.includes('partials')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  plugins: [htmlIncludes()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
});
