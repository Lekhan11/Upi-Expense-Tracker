import { generateAndroid } from './node_modules/rn-app-icon-generator/core/android-icon-generator.js';
import { validateImage } from './node_modules/rn-app-icon-generator/core/image-validator.js';

const iconPath = 'D:/kd-project/UpiTracker/app-icon.png';
const background = '#0F172A';

console.log('Validating icon...');
const isValid = await validateImage(iconPath);
if (!isValid) {
  console.error('Image must be square and at least 1024x1024 pixels.');
  process.exit(1);
}

console.log('Generating Android icons...');
await generateAndroid(iconPath, background, false, null, null);
console.log('Done! Android icons generated successfully.');
