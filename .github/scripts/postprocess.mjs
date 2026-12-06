import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs';

const dir = 'assets';
const version = process.env.GITHUB_RUN_ID || String(Date.now());

for (const name of readdirSync(dir).filter((f) => f.endsWith('.svg'))) {
  const file = `${dir}/${name}`;
  let svg = readFileSync(file, 'utf8');
  // remove any previous static override / reduced-motion override
  svg = svg.replace(/\*\{animation:none!important\}/g, '');

  if (name.startsWith('hero-')) {
    // keep the avatar alive, make the ring clearly visible
    svg = svg
      .replace('animation:spin 40s linear infinite', 'animation:spin 10s linear infinite')
      .replace('animation:spin 28s linear infinite reverse', 'animation:spin 8s linear infinite reverse');
    if (!svg.includes('.fade.avatar-bob')) {
      svg = svg.replace(
        '.fade{animation:fade .9s ease both}',
        '.fade{animation:fade .9s ease both}.fade.avatar-bob{transform-box:fill-box;transform-origin:center;animation:bob 6s ease-in-out infinite}'
      );
    }
    svg = svg.replace('<g class="fade">', '<g class="fade avatar-bob">');
  } else {
    // stats/streak/buttons must be visible in a static README
    svg = svg.replace('</svg>', '<style>*{animation:none!important}</style></svg>');
  }
  writeFileSync(file, svg);
}

for (const mode of ['light', 'dark']) {
  copyFileSync(`${dir}/hero-${mode}.svg`, `${dir}/hero-animated-${mode}.svg`);
}

let readme = readFileSync('README.md', 'utf8');
readme = readme
  .replace(/assets\/hero-light\.svg/g, 'assets/hero-animated-light.svg')
  .replace(/assets\/hero-dark\.svg/g, 'assets/hero-animated-dark.svg');
// cache-bust all generated SVG images
readme = readme.replace(/assets\/([A-Za-z0-9._-]+\.svg)(\?v=[0-9]+)?/g, `assets/$1?v=${version}`);
writeFileSync('README.md', readme);
console.log('postprocess done, version', version);
