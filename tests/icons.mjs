import { createRequire } from 'node:module';
const require = createRequire(process.env.NODE_GLOBAL || '/opt/node22/lib/node_modules/');
const sharp = require('sharp');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2f6e52"/>
<path d="M24 50 L22 18 L45 35 Z M76 50 L78 18 L55 35 Z" fill="#e8762c"/><ellipse cx="50" cy="55" rx="31" ry="27" fill="#e8762c"/>
<ellipse cx="50" cy="68" rx="19" ry="13" fill="#fff1dc"/><circle cx="39" cy="52" r="4.5" fill="#22160f"/><circle cx="61" cy="52" r="4.5" fill="#22160f"/><ellipse cx="50" cy="63" rx="5" ry="4" fill="#22160f"/></svg>`;
for (const n of [180, 192, 512]) await sharp(Buffer.from(svg), { density: 72 * n / 100 }).resize(n, n).png().toFile(`icons/icon-${n}.png`);
