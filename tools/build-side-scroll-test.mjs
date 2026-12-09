import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const imageData = relative => `data:image/svg+xml;base64,${fs.readFileSync(path.join(root, relative)).toString('base64')}`;

let html = read('side-scroll-test/prototype/index.html');
let css = read('side-scroll-test/prototype/style.css');
const js = read('side-scroll-test/prototype/app.js');
const portrait = imageData('side-scroll-test/assets/placeholders/monster-portrait-pixel-tall.svg');
const silhouette = imageData('side-scroll-test/assets/placeholders/monster-shadow-walk-2f.svg');

css = css.replaceAll("url('../assets/placeholders/monster-shadow-walk-2f.svg')", `url('${silhouette}')`);
html = html.replace('<link rel="stylesheet" href="style.css">', `<style>\n${css}\n</style>`);
html = html.replaceAll('../assets/placeholders/monster-portrait-pixel-tall.svg', portrait);
html = html.replace('<script src="app.js" defer></script>', `<script>\n${js}\n</script>`);
html = html.replace('</body>', `<script>\n` +
  `document.addEventListener('keydown',event=>{if(event.key==='Escape')parent.postMessage({type:'hv-side-scroll-test:close'},'*')});\n` +
  `</script>\n</body>`);
for (const [, embeddedScript] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(embeddedScript);
if (!html.includes(portrait) || !html.includes(silhouette) || html.includes("src=\"app.js\"") || html.includes("href=\"style.css\""))
  throw new Error('The side-scroll test document is missing embedded resources.');

const userScriptPath = path.join(root, 'HentaiVerse-Battle-Graphics.user.js');
let userScript = fs.readFileSync(userScriptPath, 'utf8');
const declaration = /^    const HV_SIDE_SCROLL_TEST_DOCUMENT = (?:'__HV_SIDE_SCROLL_TEST_DOCUMENT__'|"(?:\\.|[^"\\])*");$/m;
if (!declaration.test(userScript)) throw new Error('Side-scroll test document declaration not found in userscript.');
userScript = userScript.replace(declaration, `    const HV_SIDE_SCROLL_TEST_DOCUMENT = ${JSON.stringify(html)};`);
fs.writeFileSync(userScriptPath, userScript, 'utf8');
console.log(`Embedded side-scroll test page (${Buffer.byteLength(html)} bytes).`);
