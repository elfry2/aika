const chatHistory = document.getElementById('chat-history');
const messageTextInput = document.getElementById('message-text-input');
const sendButton = document.getElementById('send-button');
const inputForm = document.getElementById('input-form');
const aikaName = beyond.config.aikaName;
const userName = beyond.config.userName;

function appendChat(senderName, message) {
    const element = `<p><b>${senderName}</b>: ${message}</p>`;

    chatHistory.innerHTML += element;
}

window.addEventListener('load', function(event) {
    document.title = beyond.config.appName;
    
    appendChat(aikaName, beyond.aika.greet());
});

inputForm.addEventListener('submit', function(event) {
    event.preventDefault();

    appendChat(userName, messageTextInput.value);

    messageTextInput.value = '';

    appendChat(aikaName, beyond.aika.reply(messageTextInput.value));
})