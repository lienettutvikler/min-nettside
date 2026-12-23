// Lager bildene til eksempelnettsidene på forsiden fra eget materiale. Kjøres bare ved behov.
// Bruk: node scripts/make-eksempler.mjs <sti til bilfoto>
import sharp from 'sharp';
const out = 'src/assets/eksempler';
await sharp('src/assets/arbeid/handverker-forside.png')
  .extract({ left: 100, top: 300, width: 1960, height: 740 })
  .jpeg({ quality: 88 }).toFile(`${out}/bygg.jpg`);
if (process.argv[2]) await sharp(process.argv[2]).resize({ width: 1800, withoutEnlargement: true }).jpeg({ quality: 86 }).toFile(`${out}/bil.jpg`);
