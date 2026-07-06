import { IUser, IRoom, IMediaMessage } from './models.js';

const API_BASE = 'http://localhost:5000/api';
let currentUser: IUser | null = null;
let currentRoomId: string | null = null;
let currentPage = 1;

const appContainer = document.getElementById('app')!;

// Активація додатку
if (appContainer) {
    renderLogin();
}

function renderLogin() {
    appContainer.innerHTML = `
        <div class="login-box">
            <h2>Вхід у SPA Чат</h2>
            <input type="text" id="username" placeholder="Введіть ваш нікнейм..." />
            <button id="loginBtn">Увійти в систему</button>
        </div>
    `;
    
    document.getElementById('loginBtn')!.addEventListener('click', async () => {
        const usernameInput = document.getElementById('username') as HTMLInputElement;
        if (!usernameInput.value) return;

        const response = await fetch(`${API_BASE}/account/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameInput.value })
        });

        if (response.ok) {
            currentUser = await response.json();
            renderChatDashboard();
        }
    });
}

async function renderChatDashboard() {
    appContainer.innerHTML = `
        <div class="chat-container" style="display: flex; height: 100vh;">
            <div class="sidebar" style="width: 25%; border-right: 1px solid #ccc; padding: 15px; background: #fff;">
                <h3>Користувач: ${currentUser?.username}</h3>
                <hr/>
                <h4>Доступні кімнати</h4>
                <div id="roomsList">Завантаження...</div>
            </div>
            <div class="chat-window" style="width: 75%; display: flex; flex-direction: column; padding: 15px; background: #f8f9fa;">
                <div id="messagesArea" style="flex-grow: 1; overflow-y: auto; border: 1px solid #ddd; padding: 15px; background: #fff; border-radius: 4px;">
                    <p style="color: #6c757d; text-align: center;">Оберіть кімнату з лівого меню для початку обміну медіа-даними</p>
                </div>
                <div id="inputArea" style="display: none; margin-top: 15px;">
                    <button id="loadMoreBtn" style="display:block; margin: 0 auto 10px auto; width: auto; background: #6c757d;">Завантажити старіші повідомлення (Пагінація)</button>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="msgText" placeholder="Напишіть повідомлення..." style="flex-grow: 1;"/>
                        <input type="file" id="msgFile" accept="image/*" style="width: 200px;"/>
                        <button id="sendBtn" style="width: 120px; margin: 0;">Надіслати</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    await loadRooms();
}

async function loadRooms() {
    const response = await fetch(`${API_BASE}/room`);
    if (response.ok) {
        const rooms: IRoom[] = await response.json();
        const listDiv = document.getElementById('roomsList')!;
        listDiv.innerHTML = rooms.map(r => `
            <div class="room-item" data-id="${r.id}" style="cursor:pointer; padding: 10px; margin-bottom: 5px; border-radius: 4px; border: 1px solid #eee;">
                📁 <b>${r.name}</b>
            </div>
        `).join('');

        document.querySelectorAll('.room-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const target = (e.currentTarget as HTMLElement);
                currentRoomId = target.getAttribute('data-id');
                currentPage = 1;
                document.getElementById('inputArea')!.style.display = 'block';
                loadMessages(true);
            });
        });
    }
}

async function loadMessages(clearPrevious = false) {
    if (!currentRoomId) return;
    const messagesArea = document.getElementById('messagesArea')!;
    
    
    const response = await fetch(`${API_BASE}/message/room/${currentRoomId}?pageNumber=${currentPage}&pageSize=20`);
    if (response.ok) {
        const messages: IMediaMessage[] = await response.json();
        
        if (clearPrevious) messagesArea.innerHTML = '';

        const htmlContent = messages.map(m => `
            <div style="padding: 10px; border-bottom: 1px solid #f1f1f1;">
                <span style="color: #007bff;"><b>${m.username}</b></span> 
                <span style="font-size: 11px; color: #999;">${new Date(m.timestamp).toLocaleTimeString()}</span>
                <p style="margin: 5px 0 0 0;">${m.text}</p>
                ${m.mediaUrl ? `<img src="http://localhost:5000${m.mediaUrl}" style="max-width: 300px; border-radius: 4px; display:block; margin-top:8px; border: 1px solid #ddd;"/>` : ''}
            </div>
        `).join('');

        if (clearPrevious) {
            messagesArea.innerHTML = htmlContent;
        } else {
            messagesArea.innerHTML = htmlContent + messagesArea.innerHTML;
        }
        
        setupActions();
    }
}

function setupActions() {
    document.getElementById('loadMoreBtn')!.onclick = () => {
        currentPage++;
        loadMessages(false); 
    };

    document.getElementById('sendBtn')!.onclick = async () => {
        const textInput = document.getElementById('msgText') as HTMLInputElement;
        const fileInput = document.getElementById('msgFile') as HTMLInputElement;

        if (!textInput.value && (!fileInput.files || fileInput.files.length === 0)) return;

        
        const formData = new FormData();
        formData.append('text', textInput.value);
        formData.append('roomId', currentRoomId!);
        formData.append('username', currentUser!.username);
        
        if (fileInput.files && fileInput.files[0]) {
            formData.append('file', fileInput.files[0]);
        }

        const response = await fetch(`${API_BASE}/message/send`, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            textInput.value = '';
            fileInput.value = '';
            loadMessages(true); 
        }
    };
}