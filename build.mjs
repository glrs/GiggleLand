// Bundle local assets so the entire game can be copied, opened and played offline.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const text = path => readFileSync(path, 'utf8');
const data = (path, type = 'image/png') => 'data:' + type + ';base64,' + readFileSync(path).toString('base64');
const images = {
  title:data('art/title.png'), friends:data('art/friends.png'),
  day:data('art/worlds0.png'), night:data('art/worlds1.png'),
  giggle:data('art/giggle.png'),
  hud:data('art/hud.png'),
  jewels:data('art/gigglestones.png')
};
const source = ['audio/samples','js/audio','js/chapters','js/stage','js/terrain','js/magic',
  'js/art','js/world','js/ui','js/game'].map(path => text(path+'.js')).join('\n;\n');
const output = text('shell.html')
  .replace('/*LICENSE*/', () => text('LICENSE')+'\n'+text('fonts/OFL.txt'))
  .replace('FONT_DATA', () => data('fonts/Jersey10-Regular.ttf','font/ttf'))
  .replace('/*GAME*/', () => 'window.Sheets = '+JSON.stringify(images)+';\n'+source);
writeFileSync('index.html', output);
console.log('Built index.html (' + (Buffer.byteLength(output)/1048576).toFixed(1) + ' MiB)');
