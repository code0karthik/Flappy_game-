const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist-web');
const assetsDir = path.join(__dirname, 'assets');
const distAssetsDir = path.join(distDir, 'assets');

// Create dist directory
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir);
}

// Create dist/assets directory
if (!fs.existsSync(distAssetsDir)) {
    fs.mkdirSync(distAssetsDir);
}

// Copy files
const filesToCopy = ['index.html', 'style.css', 'game.js'];
for (const file of filesToCopy) {
    fs.copyFileSync(path.join(__dirname, file), path.join(distDir, file));
}

// Copy assets
const assets = fs.readdirSync(assetsDir);
for (const asset of assets) {
    fs.copyFileSync(path.join(assetsDir, asset), path.join(distAssetsDir, asset));
}

console.log('Build completed successfully.');
