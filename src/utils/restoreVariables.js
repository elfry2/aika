const fs = require('node:fs');
const config = JSON.parse(fs.readFileSync('./src/config.json'), 'utf8');

function restoreVariables(string) {
    return string
        .replaceAll(config.userName, '%userName%')
        .replaceAll(config.aikaName, '%aikaName%')
        ;
}

module.exports = restoreVariables;