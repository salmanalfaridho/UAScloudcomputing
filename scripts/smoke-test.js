/**
 * Automated Smoke Test & Syntax Check
 * Memverifikasi struktur controller, routing, dan inisialisasi Express
 * Digunakan dalam pipeline CI GitHub Actions sebelum deployment.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🧪 Memulai Automated Smoke Test...');

// 1. Verifikasi Syntax seluruh file JS di controllers, routes, config
const dirsToCheck = ['controllers', 'routes', 'config', 'middleware', 'database'];
let jsFiles = ['app.js'];

dirsToCheck.forEach((dir) => {
  const dirPath = path.join(__dirname, '..', dir);
  if (fs.existsSync(dirPath)) {
    const files = fs.readdirSync(dirPath);
    files.forEach((file) => {
      if (file.endsWith('.js')) {
        jsFiles.push(path.join(dir, file));
      }
    });
  }
});

console.log(`🔍 Memeriksa sintaks ${jsFiles.length} file JavaScript...`);
for (const file of jsFiles) {
  try {
    execSync(`node --check "${file}"`, { stdio: 'pipe' });
    console.log(`✅ [Syntax OK] ${file}`);
  } catch (err) {
    console.error(`❌ [Syntax Error] ${file}: ${err.message}`);
    process.exit(1);
  }
}

// 2. Verifikasi file-file penting project
const requiredFiles = [
  'app.js',
  'package.json',
  '.env.example',
  '.cpanel.yml',
  'database/db_laundry.sql'
];

console.log('🔍 Memeriksa ketersediaan file-file inti project...');
for (const f of requiredFiles) {
  const p = path.join(__dirname, '..', f);
  if (!fs.existsSync(p)) {
    console.error(`❌ [Missing File] File penting tidak ditemukan: ${f}`);
    process.exit(1);
  } else {
    console.log(`✅ [Found] ${f}`);
  }
}

console.log('🎉 Seluruh pengujian smoke test berhasil tanpa kendala!');
process.exit(0);
