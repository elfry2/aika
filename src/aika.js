const fs = require('node:fs');
const similarity = require('sentence-similarity');
const similarityScore = require('similarity-score');
const replaceVariables = require('./utils/replaceVariables');
const restoreVariables = require('./utils/restoreVariables');
const config = JSON.parse(fs.readFileSync('./src/config.json'), 'utf8');
const getState = require('./utils/getState');
const setState = require('./utils/setState');
const removeArrayElements = require('./utils/removeArrayElements');
const addArrayElements = require('./utils/addArrayElements');

let state = getState();

let greetingsFileContent = '';
let dialoguesFileContent = '';
let firstTimeGreetings = [];
let returningGreetings = [];
let dialogues = [];

const newLineRegEx = /\r?\n/;

greetingsFileContent
    = fs.readFileSync(`./src/personas/${config.persona}/greetings`, 'utf8');

dialoguesFileContent
    = fs.readFileSync(`./src/personas/${config.persona}/dialogues`, 'utf8');

const greetingsFileContentLines
    = greetingsFileContent.split(newLineRegEx);

for (let i = 0; i < greetingsFileContentLines.length; i++) {
    const line = greetingsFileContentLines[i];

    if (line == '' || line.startsWith('//')) {
        continue;
    }

    const splittedLine = line.split(';;');

    if (splittedLine.length != 9) {
        throw Error('Malformed greeting found in line ' + (i + 1));
    }

    const requiredTopics = (splittedLine[2].split(',,')[0] == '')
        ? []
        : splittedLine[2].split(',,')
        ;

    const requiredFlags = (splittedLine[4].split(',,')[0] == '')
        ? []
        : splittedLine[4].split(',,')
        ;

    const minimumRequiredAffectionPoints = (splittedLine[7].split(',,')[0] == '')
        ? null
        : parseFloat(splittedLine[7])
        ;

    const affectionPointsToIncrement = (splittedLine[8].split(',,')[0] == '')
        ? 0.0
        : parseFloat(splittedLine[8])
        ;

    const greeting = {
        line: splittedLine[0],
        isForFirstTime: !!parseInt(splittedLine[1]),
        requiredTopics: requiredTopics,
        topicsToRaise: splittedLine[3].split(',,'),
        requiredFlags: requiredFlags,
        flagsToRaise: splittedLine[5].split(',,'),
        flagsToLower: splittedLine[6].split(',,'),
        minimumRequiredAffectionPoints: minimumRequiredAffectionPoints,
        affectionPointsToIncrement: affectionPointsToIncrement,
    };

    if (greeting.isForFirstTime) {
        firstTimeGreetings.push(greeting);
        continue;
    }

    returningGreetings.push(greeting);
}

const dialoguesFileContentLines
    = dialoguesFileContent.split(newLineRegEx);

for (let i = 0; i < dialoguesFileContentLines.length; i++) {
    const line = dialoguesFileContentLines[i];

    if (line == '' || line.startsWith('//')) {
        continue;
    }

    const splittedLine = line.split(';;');

    if (splittedLine.length != 9) {
        throw Error('Malformed dialogue found in line ' + (i + 1));
    }

    const requiredTopics = (splittedLine[2].split(',,')[0] == '')
        ? []
        : splittedLine[2].split(',,')
        ;

    const requiredFlags = (splittedLine[4].split(',,')[0] == '')
        ? []
        : splittedLine[4].split(',,')
        ;

    const minimumRequiredAffectionPoints = (splittedLine[7].split(',,')[0] == '')
        ? null
        : parseFloat(splittedLine[7])
        ;

    const affectionPointsToIncrement = (splittedLine[8].split(',,')[0] == '')
        ? 0.0
        : parseFloat(splittedLine[8])
        ;

    const dialogue = {
        userMessage: splittedLine[0],
        aikaReply: splittedLine[1],
        requiredTopics: requiredTopics,
        topicsToRaise: splittedLine[3].split(',,'),
        requiredFlags: requiredFlags,
        flagsToRaise: splittedLine[5].split(',,'),
        flagsToLower: splittedLine[6].split(',,'),
        minimumRequiredAffectionPoints: minimumRequiredAffectionPoints,
        affectionPointsToIncrement: affectionPointsToIncrement,
    };

    console.log(dialogue)

    dialogues.push(dialogue);
}

function getRandomIntegerBetween(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);

    return Math.floor(
        Math.random()
        * (maxFloored - minCeiled + 1)
        + minCeiled
    );
}

function greet() {
    state = getState();

    const greetings = state.isFirstTime
        ? firstTimeGreetings
        : returningGreetings
        ;

    const filteredGreetings = greetings.filter(function (greeting) {
        let isAllowed = true;

        greeting.requiredTopics.forEach(function (topic) {
            if (!state.raisedTopics.includes(topic)) {
                isAllowed = false;
            }
        });

        greeting.requiredFlags.forEach(function (flag) {
            if (!state.raisedFlags.includes(flag)) {
                isAllowed = false;
            }
        });

        if (
            greetings.minimumRequiredAffectionPoints !== null
            && (
                greeting.minimumRequiredAffectionPoints
                > state.affectionPoints
            )
        ) {
            isAllowed = false;
        }

        return isAllowed;
    });

    const selectedGreeting = filteredGreetings[
        getRandomIntegerBetween(0, filteredGreetings.length - 1)
    ];



    setState({
        ...state,
        isFirstTime: false,
        raisedTopics: selectedGreeting.topicsToRaise,
        raisedFlags: removeArrayElements(
            addArrayElements(
                state.raisedFlags,
                selectedGreeting.flagsToRaise,
            ),
            selectedGreeting.flagsToLower
        ),
        affectionPoints: state.affectionPoints
            += selectedGreeting.affectionPointsToIncrement,
    });

    return replaceVariables(selectedGreeting.line);
}
let winkOpts = { f: similarityScore.winklerMetaphone, options: { threshold: 0 } }
const punctuationRegEx = /[\$\uFFE5\^\+=`~<>{}\[\]|\u3000-\u303F!-#%-\x2A,-/:;\x3F@\x5B-\x5D_\x7B}\u00A1\u00A7\u00AB\u00B6\u00B7\u00BB\u00BF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061E\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u0AF0\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166D\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B5A-\u1B60\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E3B\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]+/g;

function reply(message) {
    state = getState();

    const sanitisedMessage = restoreVariables(message)
        .toLowerCase()
        .replaceAll(punctuationRegEx, '')
        ;

    const filteredDialogues = dialogues.filter(function (dialogue) {
        let isAllowed = true;

        dialogue.requiredTopics.forEach(function (topic) {
            if (!state.raisedTopics.includes(topic)) {
                isAllowed = false;
            }
        });

        dialogue.requiredFlags.forEach(function (flag) {
            if (!state.raisedFlags.includes(flag)) {
                isAllowed = false;
            }
        });

        if (
            dialogue.minimumRequiredAffectionPoints !== null
            && (
                dialogue.minimumRequiredAffectionPoints
                > state.affectionPoints
            )
        ) {
            isAllowed = false;
        }

        return isAllowed;
    });

    let maximumSimilarity = 0.0;

    const weighedFilteredDialogues
        = filteredDialogues.map(function (dialogue) {
            const sanitisedDialogueUserMessage = dialogue.userMessage
                .toLowerCase()
                .replaceAll(punctuationRegEx, '')
                ;

            const a = sanitisedDialogueUserMessage.split(' ');
            const b = sanitisedMessage.split(' ');

            const aToBSimilarity = similarity(a, b, winkOpts).score / b.length;
            const bToASimilarity = similarity(b, a, winkOpts).score / a.length;

            const weighedDialogue = {
                ...dialogue,
                similarity: Math.min(aToBSimilarity, bToASimilarity)
            };

            if (weighedDialogue.similarity > maximumSimilarity) {
                maximumSimilarity = weighedDialogue.similarity;
            }

            return weighedDialogue;
        });

    const mostSimilarFilteredDialogues
        = weighedFilteredDialogues.filter(function (dialogue) {
            return dialogue.similarity == maximumSimilarity;
        });

    const selectedDialogue = mostSimilarFilteredDialogues[
        getRandomIntegerBetween(0, mostSimilarFilteredDialogues.length - 1)
    ];

    setState({
        ...state,
        raisedTopics: selectedDialogue.topicsToRaise,
        raisedFlags: removeArrayElements(
            addArrayElements(
                state.raisedFlags,
                selectedDialogue.flagsToRaise,
            ),
            selectedDialogue.flagsToLower
        ),
        affectionPoints: state.affectionPoints
            += selectedDialogue.affectionPointsToIncrement,
    });


    return replaceVariables(selectedDialogue.aikaReply);
}

module.exports = {
    greet,
    reply,
}