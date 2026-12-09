// Run from any directory: node tools/build-runtime.cjs
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=JSON.parse(fs.readFileSync(path.join(root,'scripts/runtime-sources.json'),'utf8'));
const output='/* Pulse Impact v76 — generated from scripts/runtime-sources.json */\n'+files.map(file=>'\n/* '+file+' */\n'+fs.readFileSync(path.join(root,file),'utf8')+'\n;').join('\n');
fs.writeFileSync(path.join(root,'scripts/runtime.js'),output);
console.log('scripts/runtime.js atualizado.');
