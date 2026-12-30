const chatHistory = document.getElementById('chat-history');
const messageTextInput = document.getElementById('message-text-input');
const sendButton = document.getElementById('send-button');
const inputForm = document.getElementById('input-form');
const somethingWentWrong = document.getElementById('something-went-wrong');
const aikaName = beyond.config.aikaName;
const userName = beyond.config.userName;

function appendChat(senderName, message) {
    const element = `<p><b>${senderName}</b>: ${message}</p>`;

    chatHistory.innerHTML += element;
}

inputForm.addEventListener('submit', function(event) {
    event.preventDefault();

    appendChat(userName, messageTextInput.value);

    appendChat(aikaName, beyond.aika.reply(messageTextInput.value));

    messageTextInput.value = '';

    window.scrollTo(0, document.body.scrollHeight);

    messageTextInput.focus();
});


window.addEventListener('load', function(event) {
    document.title = beyond.config.appName;
    
    appendChat(aikaName, beyond.aika.greet());

    somethingWentWrong.style.display = 'none';
});