import { randomBytes, createHash } from 'crypto';

function generateKey(prefix = 'SHOP') {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const segments = [];
  for (let s = 0; s < 3; s++) {
    let seg = '';
    for (let i = 0; i < 4; i++) {
      seg += chars[randomBytes(1)[0] % chars.length];
    }
    segments.push(seg);
  }
  return `${prefix}-${segments.join('-')}`;
}

const key = generateKey();
const hash = createHash('sha256').update(key.toUpperCase()).digest('hex');

console.log('\n=======================================');
console.log('  Shop Manager - License Key Generator');
console.log('=======================================');
console.log(`  License Key : ${key}`);
console.log(`  SHA-256 Hash: ${hash}`);
console.log('---------------------------------------');
console.log('  1. Provide the KEY to the shop owner.');
console.log('  2. Insert HASH & Gmail in config/licenses.js.');
console.log('  3. Commit and push to deploy.\n');
