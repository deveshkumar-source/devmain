const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../public/images');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Minimal valid JPEG buffer (1x1 pixel)
const minimalJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64'
);

for (let i = 1; i <= 10; i++) {
  const filePath = path.join(dir, `${i}.jpg`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, minimalJpeg);
  }
}

console.log('Successfully created placeholder images in public/images/');
