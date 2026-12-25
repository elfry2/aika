const fs = require('node:fs');
const config = JSON.parse(fs.readFileSync('./src/config.json'), 'utf8');

function replaceVariables(string) {
    return string
        .replaceAll('%userName%', config.userName)
        .replaceAll('%aikaName%', config.aikaName)
        ;
}

module.exports = replaceVariables;