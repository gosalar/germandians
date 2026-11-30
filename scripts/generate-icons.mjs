import { stat } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const MAX_ICON_BYTES = 50 * 1024;

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
  <rect width="64" height="64" fill="#10182e"/>
  <path d="M45 23a18 18 0 1 0 0 23V32H31v8h6v2a10 10 0 1 1 1-14z" fill="#f7f5ef"/>
  <path d="M14 53h36" stroke="#f5c400" stroke-width="5"/>
</svg>`;

const ICONS = [
  { path: 'public/apple-touch-icon.png', size: 180 },
  { path: 'public/icon-192.png', size: 192 },
  { path: 'public/icon-512.png', size: 512 },
];

const renderHtml = (size) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: ${size}px; height: ${size}px; overflow: hidden; background: #10182e; }
  svg { display: block; width: ${size}px; height: ${size}px; }
</style>
</head>
<body>${ICON_SVG}</body>
</html>`;

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' });

try {
  for (const icon of ICONS) {
    const page = await browser.newPage({ viewport: { width: icon.size, height: icon.size }, deviceScaleFactor: 1 });
    await page.setContent(renderHtml(icon.size));
    await page.screenshot({ path: icon.path });
    await page.close();
    const { size } = await stat(icon.path);
    if (size === 0 || size > MAX_ICON_BYTES) {
      throw new Error(`${icon.path} is ${size} bytes (expected 1..${MAX_ICON_BYTES})`);
    }
    console.log(`${icon.path}: ${size} bytes`);
  }
} finally {
  await browser.close();
}
