// 取得畫面切換控制
const loginScreen = document.getElementById('loginScreen');
const mainScreen = document.getElementById('mainScreen');
const enterBtn = document.getElementById('enterBtn');

// 取得基本欄位
const groupIdInput = document.getElementById('groupId');
const usernameInput = document.getElementById('username');
const displayGroupName = document.getElementById('displayGroupName');
const displayUser = document.getElementById('displayUser');

// 取得商品表單欄位
const itemNameInput = document.getElementById('itemName');
const itemUrlInput = document.getElementById('itemUrl');
const itemNoteInput = document.getElementById('itemNote');
const itemImageInput = document.getElementById('itemImage');
const addBtn = document.getElementById('addBtn');
const listContainer = document.getElementById('listContainer');
const itemCount = document.getElementById('itemCount');

// 目前的使用者狀態
let currentRole = 'chiikawa'; // 預設吉伊
let currentGroup = '';
let currentName = '';

// 本地臨時清單庫（晚點串接 Supabase 雲端）
let shoppingList = [];

// 角色對應的表情符號與貼紙
// 角色對應的圖片、名稱與背景色
const roleConfig = {
    chiikawa: { img: 'https://img2.91mai.com/o2o/image/cc99fb35-c605-4666-9cf7-6058c47f7645.jpg', name: '吉伊卡哇', color: 'bg-[#FFF0F5]' },
    hachiware: { img: 'https://img2.91mai.com/o2o/image/65431ff4-7c34-49e3-9240-5d92ace16fab.jpg', name: '小八貓', color: 'bg-[#E0F2FE]' },
    usagi: { img: 'https://img2.91mai.com/o2o/image/60817ea8-a092-4239-a4fe-2eb0a8db4b8e.jpg', name: '烏薩奇', color: 'bg-[#FEF08A]' },
    momonga: { img: 'https://img2.91mai.com/o2o/image/353a710a-89cb-439f-ab29-7d9e88824f91.jpg', name: '飛鼠', color: 'bg-purple-100' }
};

// 選擇角色點擊事件
window.selectRole = function(role, element) {
    currentRole = role;
    // 清除其他按鈕的邊框
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('border-[#4B4B4B]');
        btn.classList.add('border-transparent');
    });
    // 幫選中的加上溫柔深灰邊框
    element.classList.remove('border-transparent');
    element.classList.add('border-[#4B4B4B]');
}

// 點擊進入房間
enterBtn.addEventListener('click', () => {
    const group = groupIdInput.value.trim();
    const name = usernameInput.value.trim();

    if (!group || !name) {
        alert('請填寫群組房間號碼與你的暱稱唷！');
        return;
    }

    currentGroup = group;
    currentName = name;

    // 更新主畫面資訊
    displayGroupName.textContent = `房間：${currentGroup}`;
    displayUser.textContent = `${roleConfig[currentRole].emoji} ${currentName} (${roleConfig[currentRole].name})`;

    // 切換顯示畫面
    loginScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');

    // 讀取該房間的本機模擬資料（之後會換成 Supabase 撈取）
    shoppingList = JSON.parse(localStorage.getItem(`group_${currentGroup}`)) || [];
    renderList();
});

// 退出房間
window.leaveRoom = function() {
    loginScreen.classList.remove('hidden');
    mainScreen.classList.add('hidden');
}

// 監聽新增按鈕
addBtn.addEventListener('click', () => {
    const name = itemNameInput.value.trim();
    const url = itemUrlInput.value.trim();
    const note = itemNoteInput.value.trim();
    const imageFile = itemImageInput.files[0];

    if (!name) {
        alert('請輸入商品名稱！');
        return;
    }

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function (e) {
            saveItem(name, url, note, e.target.result);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveItem(name, url, note, null);
    }
});

function saveItem(name, url, note, imageBase64) {
    const newItem = {
        id: Date.now(),
        name: name,
        url: url,
        note: note,
        image: imageBase64,
        isBought: false,
        creator: currentName,
        creatorRole: currentRole
    };

    shoppingList.unshift(newItem);
    localStorage.setItem(`group_${currentGroup}`, JSON.stringify(shoppingList));
    renderList();
    clearForm();
}

function renderList() {
    listContainer.innerHTML = '';
    itemCount.textContent = `${shoppingList.length} 項`;

    if (shoppingList.length === 0) {
        listContainer.innerHTML = `<p class="text-center text-gray-400 py-8 text-xs">目前還沒有許願商品，打字新增一個吧！</p>`;
        return;
    }

    shoppingList.forEach(item => {
        const card = document.createElement('div');
        const role = roleConfig[item.creatorRole] || roleConfig.chiikawa;
        
        // 如果買到了，變淡且加上刪除線
        card.className = `bg-white rounded-2xl shadow-sm overflow-hidden border-2 transition ${item.isBought ? 'opacity-40 border-gray-100' : 'border-[#E0F2FE]'}`;
        
        card.innerHTML = `
            <div class="p-4 flex gap-3">
                ${item.image ? `<img src="${item.image}" class="w-20 h-20 object-cover rounded-2xl border flex-shrink-0">` : `
                    <div class="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 text-xs flex-shrink-0">NO IMAGE</div>
                `}
                
                <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between">
                        <h3 class="font-bold text-sm text-[#4B4B4B] truncate ${item.isBought ? 'line-through text-gray-400' : ''}">${item.name}</h3>
                        <input type="checkbox" ${item.isBought ? 'checked' : ''} onclick="toggleStatus(${item.id})" class="w-5 h-5 rounded-full text-blue-400 border-gray-300 focus:ring-0 cursor-pointer ml-1">
                    </div>
                    
                    ${item.note ? `<p class="text-xs text-gray-500 mt-1 break-words">${item.note}</p>` : ''}
                    
                    <div class="flex items-center justify-between mt-2">
                        <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${role.color} text-gray-700">
                            ${role.emoji} ${item.creator}
                        </span>
                        
                        ${item.url ? `<a href="${item.url}" target="_blank" class="text-xs text-blue-400 hover:underline">🔗 看連結</a>` : ''}
                    </div>
                </div>
            </div>
            <div class="bg-gray-50 px-4 py-1 flex justify-end border-t border-gray-50">
                <button onclick="deleteItem(${item.id})" class="text-[10px] text-gray-400 hover:text-red-400">刪除</button>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

window.toggleStatus = function(id) {
    shoppingList = shoppingList.map(item => {
        if (item.id === id) {
            item.isBought = !item.isBought;
            // 療癒的小彩蛋聲音模擬
            if(item.isBought && currentRole === 'usagi') {
                alert('🐰：烏拉ーー！！(買到了)');
            }
        }
        return item;
    });
    localStorage.setItem(`group_${currentGroup}`, JSON.stringify(shoppingList));
    renderList();
};

window.deleteItem = function(id) {
    if (confirm('要把這個願望刪除嗎？')) {
        shoppingList = shoppingList.filter(item => item.id !== id);
        localStorage.setItem(`group_${currentGroup}`, JSON.stringify(shoppingList));
        renderList();
    }
};

function clearForm() {
    itemNameInput.value = '';
    itemUrlInput.value = '';
    itemNoteInput.value = '';
    itemImageInput.value = '';
}