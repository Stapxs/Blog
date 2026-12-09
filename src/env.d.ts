/**
 * astro.config.mjs 通过 vite.define 注入的站点版本号，
 * 与 public/version.json（scripts/site-version.mjs 写入）同源同值。
 */
declare const __SITE_VERSION__: string;
