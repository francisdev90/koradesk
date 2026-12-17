import sharp from 'sharp';
import fs from 'fs';

async function generateIcons() {
  const svgBuffer = fs.readFileSync('public/icons/invlyra-mark.svg');
  
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile('public/icons/invlyra-icon-192.png');
    
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile('public/icons/invlyra-icon-512.png');
    
  console.log('Icons generated successfully.');
}

generateIcons().catch(console.error);
