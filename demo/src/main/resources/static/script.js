// UI Elements
const loginPage = document.getElementById('login-page');
const chatPage = document.getElementById('chat-page');
const stepPhone = document.getElementById('step-phone');
const stepOtp = document.getElementById('step-otp');
const phoneInput = document.getElementById('phone-input');
const nextBtn = document.getElementById('next-btn');
const otpInput = document.getElementById('otp-input');
const verifyBtn = document.getElementById('verify-btn');
const displayPhone = document.getElementById('display-phone');
const myNumberDisplay = document.getElementById('my-number-display');

const contactsList = document.getElementById('contacts-list');
const noChatSelected = document.getElementById('no-chat-selected');
const chatInterface = document.getElementById('chat-interface');
const chatUserTitle = document.getElementById('chat-user-title');
const chatBox = document.getElementById('chat-box');
const msgInput = document.getElementById('msg-input');
const sendBtn = document.getElementById('send-btn');
const logoutBtn = document.getElementById('logout-btn');

let stompClient = null;
let currentPhone = null;
let selectedContact = null; // NEW: Tracks who we are talking to

// --- 1. Login Logic ---
nextBtn.addEventListener('click', () => {
    const phone = phoneInput.value.trim();
    if (phone.length > 5) {
        currentPhone = phone;
        fetch(`/api/auth/send-otp?phone=${encodeURIComponent(phone)}`, { method: 'POST' })
            .then(res => {
                if(res.ok) {
                    stepPhone.classList.add('hidden');
                    stepOtp.classList.remove('hidden');
                    displayPhone.innerText = currentPhone;
                }
            });
    }
});

verifyBtn.addEventListener('click', () => {
    const otp = otpInput.value.trim();
    if (otp.length === 4) {
        fetch(`/api/auth/verify-otp?phone=${encodeURIComponent(currentPhone)}&otp=${otp}`, { method: 'POST' })
            .then(res => {
                if(res.ok) initializeApp();
            });
    }
});

// --- 2. Start Application ---
function initializeApp() {
    loginPage.classList.add('hidden');
    chatPage.classList.remove('hidden');
    myNumberDisplay.innerText = "Me: " + currentPhone;

    loadContacts();

    // Connect to WebSocket and subscribe to PRIVATE channel
    const socket = new SockJS('/ws');
    stompClient = Stomp.over(socket);
    stompClient.connect({}, () => {
        // We only listen to messages sent specifically to our phone number!
        stompClient.subscribe('/topic/private/' + currentPhone, onMessageReceived);
    });
}

// --- 3. Contacts & Sidebar Logic ---
function loadContacts() {
    fetch('/api/users')
        .then(res => res.json())
        .then(users => {
            contactsList.innerHTML = '';
            users.forEach(user => {
                // Don't show ourselves in the contact list
                if(user.phoneNumber !== currentPhone) {
                    const div = document.createElement('div');
                    div.classList.add('contact-item');
                    div.innerHTML = `<div class="contact-avatar"></div><div><strong>${user.phoneNumber}</strong></div>`;

                    // When a contact is clicked, open the chat!
                    div.addEventListener('click', () => openChat(user.phoneNumber));
                    contactsList.appendChild(div);
                }
            });
        });
}

function openChat(contactPhone) {
    selectedContact = contactPhone;
    chatUserTitle.innerText = contactPhone;

    noChatSelected.classList.add('hidden');
    chatInterface.classList.remove('hidden');
    chatBox.innerHTML = ''; // Clear old messages

    // Fetch history between us and the selected contact
    fetch(`/api/chat/history/${encodeURIComponent(currentPhone)}/${encodeURIComponent(selectedContact)}`)
        .then(res => res.json())
        .then(messages => {
            messages.forEach(msg => displayMessage(msg));
        });
}

// --- 4. Messaging Logic ---
function handleSend() {
    const content = msgInput.value.trim();
    if (content && stompClient && selectedContact) {
        const chatMessage = {
            sender: currentPhone,
            recipient: selectedContact, // Tell the server who to send it to
            content: content
        };
        // Send to the new private endpoint
        stompClient.send("/app/chat.private", {}, JSON.stringify(chatMessage));
        msgInput.value = '';
    }
}

function onMessageReceived(payload) {
    const message = JSON.parse(payload.body);

    // Only display it if it belongs to the currently open chat window
    if (message.sender === selectedContact || message.recipient === selectedContact) {
        displayMessage(message);
    }
}

function displayMessage(message) {
    const messageType = message.sender === currentPhone ? 'sent' : 'received';
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', messageType);

    let date = message.timestamp ? new Date(message.timestamp) : new Date();
    let timeString = `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;

    msgDiv.innerHTML = `<p>${message.content}</p><span class="time">${timeString}</span>`;

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

sendBtn.addEventListener('click', handleSend);
msgInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

// Logout
logoutBtn.addEventListener('click', () => {
    if (stompClient) stompClient.disconnect();
    window.location.reload(); // Quickest way to clear state
});