import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const {messages:{ja,en}} = createRequire(import.meta.url)('../locales.js');
export function japanesePage() {
  const base = 'https://peterkuo.github.io/jp-rirekisho/';
  return readFileSync('index.html','utf8').replaceAll('\r\n','\n')
    .replace('<html lang="en"', '<html lang="ja"')
    .replaceAll(en.pageTitle, ja.pageTitle).replaceAll(en.summary, ja.summary)
    .replace('rel="canonical" href="'+base+'"','rel="canonical" href="'+base+'ja.html"')
    .replace('property="og:url" content="'+base+'"','property="og:url" content="'+base+'ja.html"')
    .replace(/(data-text="([^"]+)"[^>]*>)[^<]*(?=<\/)/g,(all,start,key)=>ja[key]?start+ja[key].replaceAll('&','&amp;').replaceAll('<','&lt;'):all)
    .replace('&amp;lang=en"', '&amp;lang=ja"');
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) writeFileSync('ja.html',japanesePage());
