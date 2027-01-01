import { defineConfig, type Plugin } from "vite";

/** Puts the built JS and CSS inside index.html, so the page loads in one request. */
function inlineAssets(): Plugin {
  return {
    name: "inline-assets",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const html = bundle["index.html"];
      if (html?.type !== "asset") throw new Error("index.html was not built");
      let page = String(html.source);

      for (const [name, file] of Object.entries(bundle)) {
        const isCss = file.type === "asset" && name.endsWith(".css");
        if (!isCss && file.type !== "chunk") continue;
        const tag = isCss
          ? new RegExp(`<link[^>]*href="/${name}"[^>]*>`)
          : new RegExp(`<script[^>]*src="/${name}"[^>]*></script>`);
        if (!tag.test(page)) throw new Error(`No tag found for ${name}`);
        const content = isCss
          ? `<style>${file.source}</style>`
          : `<script type="module">${file.type === "chunk" ? file.code.replaceAll("</script", "<\\/script") : ""}</script>`;
        page = page.replace(tag, () => content);
        delete bundle[name];
      }
      html.source = page;
    },
  };
}

export default defineConfig({
  build: { assetsInlineLimit: 100_000, modulePreload: false },
  plugins: [inlineAssets()],
});
