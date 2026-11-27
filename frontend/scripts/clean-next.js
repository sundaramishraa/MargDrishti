const { rmSync } = require('node:fs');
const { resolve } = require('node:path');

rmSync(resolve(__dirname, '..', '.next'), { recursive: true, force: true });
