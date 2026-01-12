declare global {
  interface Window {
    $bilibili_browser: typeof browser;
  }
}
window.$bilibili_browser = browser;

export {};
