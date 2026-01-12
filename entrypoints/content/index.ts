import App from "./App.vue";
import { createApp } from "vue";
import "./reset.css";

export default defineContentScript({
  matches: ["https://www.bilibili.com/*"],
  cssInjectionMode: "ui",

  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: "vue-overlay",
      position: "modal",
      zIndex: 99999,
      onMount(container, _shadow, shadowHost) {
        shadowHost.style.pointerEvents = "none";
        const app = createApp(App);
        app.mount(container);
        return app;
      },
      onRemove(app) {
        app?.unmount();
      },
    });

    // Mount initially
    ui.mount();

    // Re-mount when page changes
    ctx.addEventListener(window, "wxt:locationchange", (event) => {
      ui.mount();
    });
  },
});
