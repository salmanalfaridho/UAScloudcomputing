/**
 * Script Verifikasi Template EJS
 * Memeriksa apakah seluruh file template EJS dapat dikompilasi tanpa syntax error.
 * Digunakan dalam pipeline CI (GitHub Actions) dan pengujian lokal.
 */

const ejs = require('ejs');
const fs = require('fs');
const path = require('path');

const viewsDir = path.join(__dirname, '..', 'views');
let hasError = false;
let fileCount = 0;

function checkDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      checkDirectory(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.ejs')) {
      fileCount++;
      const content = fs.readFileSync(fullPath, 'utf8');
      try {
        ejs.compile(content);
        console.log(`✅ [OK] ${path.relative(viewsDir, fullPath)}`);
      } catch (err) {
        hasError = true;
        console.error(`❌ [ERROR] ${path.relative(viewsDir, fullPath)}: ${err.message}`);
      }
    }
  }
}

console.log('🔍 Memeriksa sintaks seluruh template EJS...');
checkDirectory(viewsDir);

console.log('----------------------------------------------------');
console.log(`Total template diperiksa: ${fileCount} file`);

if (hasError) {
  console.error('❌ Terdapat kesalahan sintaks pada salah satu template EJS!');
  process.exit(1);
} else {
  console.log('🎉 Seluruh template EJS valid dan siap dideploy!');
  process.exit(0);
}
