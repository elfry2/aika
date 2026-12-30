const fs = require('node:fs');

function getState() {
    return JSON.parse(fs.readFileSync('./src/state.json'), 'utf8');
}

module.exports = getState;