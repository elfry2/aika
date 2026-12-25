const { contextBridge } = require('electron');
const fs = require('node:fs');
const aika = require('./src/aika.js');
const config = JSON.parse(fs.readFileSync('./src/config.json'), 'utf8');

contextBridge.exposeInMainWorld('beyond', {
  aika,
  config,
});