const fs = require('node:fs');

function setState(stateObject) {
    fs.writeFileSync(
        './src/state.json',
        JSON.stringify(stateObject)
    );
}

module.exports = setState;