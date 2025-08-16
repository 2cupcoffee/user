// App "state"
let localUsers = []; // Start empty, no API fetch
let editingUserId = null;

const sidebar = document.getElementById('sidebar');
const sidebarUsers = document.getElementById('sidebar-users');
const sidebarToggle = document.getElementById('sidebar-toggle');
const addUserBtn = document.getElementById('add-user-btn');
const userModalBg = document.getElementById('user-modal-bg');
const userForm = document.getElementById('user-form');
const modalTitle = document.getElementById('modal-title');
const nameInput = document.getElementById('name-input');
const jobInput = document.getElementById('job-input');
const avatarInput = document.getElementById('avatar-input');
const avatarPreview = document.getElementById('avatar-preview');
const modalSubmit = document.getElementById('modal-submit');
const modalCancel = document.getElementById('modal-cancel');
const userList = document.getElementById('user-list');

// Sidebar toggle
let sidebarOpen = false;
sidebarToggle.onclick = function () {
  sidebarOpen = !sidebarOpen;
  sidebar.style.width = sidebarOpen ? '210px' : '64px';
  renderSidebarUsers();
};

// Render Functions
function renderSidebarUsers() {
  sidebarUsers.innerHTML = '';
  localUsers.forEach((user) => {
    const div = document.createElement('div');
    div.className = 'flex items-center w-full px-2 group';
    div.innerHTML = `
            <img src="${user.avatar}" alt="${
      user.first_name
    }" class="w-10 h-10 rounded-full border-2 border-white mr-0 ${
      sidebarOpen ? 'mr-3' : ''
    }">
            <span class="transition-opacity whitespace-nowrap ${
              sidebarOpen ? 'opacity-100' : 'opacity-0'
            }">${user.first_name} ${user.last_name || ''}</span>
            <button title="Delete" data-id="${
              user.id
            }" class="ml-auto bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 text-xs ${
      sidebarOpen ? '' : 'hidden'
    }">✕</button>
          `;

    div.onclick = (e) => {
      if (e.target.tagName === 'BUTTON') return;
      showUserModal(user);
    };

    div.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      handleDeleteUser(user.id);
    };
    sidebarUsers.appendChild(div);
  });
}

function renderUserList() {
  if (localUsers.length === 0) {
    userList.innerHTML = `
            <div class="bg-white p-6 rounded-xl shadow mt-2 text-center text-gray-500">
              No users yet. Add one!
            </div>`;
    return;
  }

  userList.innerHTML = `
          <div class="bg-white p-6 rounded-xl shadow mt-2">
            <div class="text-lg font-bold mb-3">All Users</div>
            <div id="user-list-inner">
              ${localUsers
                .map(
                  (user) => `
                <div class="flex items-center py-2 border-b last:border-0 cursor-pointer hover:bg-blue-50 user-row" data-id="${
                  user.id
                }">
                  <img src="${
                    user.avatar
                  }" class="w-10 h-10 rounded-full border border-slate-200 mr-3">
                  <div class="flex-1">
                    <b>${user.first_name} ${user.last_name || ''}</b><br>
                    <span class="text-gray-500 text-sm">${
                      user.email || ''
                    }</span>
                  </div>
                  <button title="Delete" class="del-btn bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button>
                </div>`
                )
                .join('')}
            </div>
          </div>
        `;

  document.querySelectorAll('.user-row').forEach((row) => {
    const id = Number(row.getAttribute('data-id'));
    row.onclick = (e) => {
      if (e.target.classList.contains('del-btn')) return;
      const user = localUsers.find((u) => u.id === id);
      showUserModal(user);
    };

    row.querySelector('.del-btn').onclick = function (e) {
      e.stopPropagation();
      handleDeleteUser(id);
    };
  });
}

// Modal Controls
function showUserModal(user) {
  editingUserId = user ? user.id : null;
  nameInput.value = user
    ? `${user.first_name} ${user.last_name || ''}`.trim()
    : '';
  jobInput.value = user && user.job ? user.job : '';
  modalTitle.innerText = user ? 'Edit User' : 'Add User';
  modalSubmit.innerText = user ? 'Update' : 'Add';
  avatarPreview.classList.add('hidden');
  avatarInput.value = '';
  if (user && user.avatar) {
    avatarPreview.src = user.avatar;
    avatarPreview.classList.remove('hidden');
  }
  userModalBg.classList.remove('hidden');
}

modalCancel.onclick = function () {
  userModalBg.classList.add('hidden');
  avatarPreview.classList.add('hidden');
  userForm.reset();
};

avatarInput.onchange = function () {
  if (this.files && this.files[0]) {
    avatarPreview.src = URL.createObjectURL(this.files);
    avatarPreview.classList.remove('hidden');
  }
};

userForm.onsubmit = function (e) {
  e.preventDefault();
  const [first, ...rest] = nameInput.value.trim().split(' ');
  const last = rest.join(' ') || '';
  const file = avatarInput.files ? avatarInput.files[0] : null;

  function addOrUpdateUser(avatarData) {
    if (editingUserId) {
      const user = localUsers.find((u) => u.id === editingUserId);
      user.first_name = first || '';
      user.last_name = last || '';
      user.job = jobInput.value || '';
      if (avatarData) user.avatar = avatarData;
    } else {
      const newId = localUsers.length
        ? Math.max(...localUsers.map((u) => u.id)) + 1
        : 1001;
      localUsers.push({
        id: newId,
        first_name: first || '',
        last_name: last || '',
        avatar: avatarData || 'https://reqres.in/img/faces/1-image.jpg',
        email: 'user' + newId + '@mail.fake',
        job: jobInput.value || '',
      });
    }
    renderSidebarUsers();
    renderUserList();
    userModalBg.classList.add('hidden');
    userForm.reset();
  }

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      addOrUpdateUser(e.target.result); // Base64
    };
    reader.readAsDataURL(file);
  } else {
    // If no new file, use the preview's src (when editing), otherwise fallback
    addOrUpdateUser(
      !avatarPreview.classList.contains('hidden') ? avatarPreview.src : null
    );
  }
};

function handleDeleteUser(id) {
  if (!window.confirm('Delete this user?')) return;
  localUsers = localUsers.filter((u) => u.id !== id);
  renderSidebarUsers();
  renderUserList();
}

addUserBtn.onclick = () => showUserModal(null);

// Initial Render (empty state)
renderUserList();
