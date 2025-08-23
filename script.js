// App state
let localUsers = [];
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
const emailInput = document.getElementById('email-input');
const avatarInput = document.getElementById('avatar-input');
const avatarPreview = document.getElementById('avatar-preview');
const modalSubmit = document.getElementById('modal-submit');
const modalCancel = document.getElementById('modal-cancel');
const userList = document.getElementById('user-list');

let sidebarOpen = false;
sidebarToggle.onclick = function () {
  sidebarOpen = !sidebarOpen;
  sidebar.style.width = sidebarOpen ? '210px' : '64px';
  renderSidebarUsers();
};

function createInitialsAvatar(name, size = 40) {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0]?.toUpperCase() || '')
        .join('')
    : '';

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Background color (Tailwind blue-400)
  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(0, 0, size, size);

  // Text style
  ctx.font = `${size / 2}px Arial`;
  ctx.fillStyle = 'white';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(initials, size / 2, size / 2);

  return canvas.toDataURL();
}

function renderSidebarUsers() {
  sidebarUsers.innerHTML = '';
  localUsers.forEach((user) => {
    const avatarSrc =
      user.avatar ||
      createInitialsAvatar(`${user.first_name} ${user.last_name}`);

    const div = document.createElement('div');
    div.className = 'flex items-center w-full px-2 group';
    div.innerHTML = `
      <img src="${avatarSrc}" alt="${
      user.first_name
    }" class="w-10 h-10 rounded-full border-2 border-white mr-0 ${
      sidebarOpen ? 'mr-3' : ''
    }">
      <span class="transition-opacity whitespace-nowrap ${
        sidebarOpen ? 'opacity-100' : 'opacity-0'
      }">${user.first_name} ${user.last_name || ''}</span>
      <button title="Details" data-id="${
        user.id
      }" class="ml-auto bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 text-xs mr-1 ${
      sidebarOpen ? '' : 'hidden'
    }">Details</button>
      <button title="Delete" data-id="${
        user.id
      }" class="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 text-xs ${
      sidebarOpen ? '' : 'hidden'
    }">✕</button>
    `;

    div.onclick = (e) => {
      if (e.target.tagName === 'BUTTON') return;
      showUserModal(user);
    };

    div.querySelector('button[title="Delete"]').onclick = (e) => {
      e.stopPropagation();
      handleDeleteUser(user.id);
    };

    div.querySelector('button[title="Details"]').onclick = (e) => {
      e.stopPropagation();
      showUserDetails(user);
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
          .map((user) => {
            const avatarSrc =
              user.avatar ||
              createInitialsAvatar(`${user.first_name} ${user.last_name}`);
            return `
            <div class="flex items-center py-2 border-b last:border-0 cursor-pointer hover:bg-blue-50 user-row" data-id="${
              user.id
            }">
              <img src="${avatarSrc}" class="w-10 h-10 rounded-full border border-slate-200 mr-3">
              <div class="flex-1">
                <b>${user.first_name} ${user.last_name || ''}</b><br>
                <span class="text-gray-500 text-sm">${user.email || ''}</span>
              </div>
              <button title="Details" class="detail-btn bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs mr-1">Details</button>
              <button title="Delete" class="del-btn bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button>
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;

  document.querySelectorAll('.user-row').forEach((row) => {
    const id = Number(row.getAttribute('data-id'));
    const user = localUsers.find((u) => u.id === id);

    row.onclick = (e) => {
      if (
        e.target.classList.contains('del-btn') ||
        e.target.classList.contains('detail-btn')
      ) {
        return;
      }
      showUserModal(user);
    };

    row.querySelector('.del-btn').onclick = function (e) {
      e.stopPropagation();
      handleDeleteUser(id);
    };

    row.querySelector('.detail-btn').onclick = function (e) {
      e.stopPropagation();
      showUserDetails(user);
    };
  });
}

function showUserModal(user) {
  editingUserId = user ? user.id : null;
  nameInput.value = user
    ? `${user.first_name} ${user.last_name || ''}`.trim()
    : '';
  jobInput.value = user && user.job ? user.job : '';
  emailInput.value = user && user.email ? user.email : '';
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
  const email = emailInput.value.trim();

  if (!email) {
    alert('Please enter a valid email.');
    return;
  }

  function addOrUpdateUser(avatarData) {
    if (editingUserId) {
      const user = localUsers.find((u) => u.id === editingUserId);
      user.first_name = first || '';
      user.last_name = last || '';
      user.email = email;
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
        email,
        job: jobInput.value || '',
        avatar: avatarData || null,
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
      addOrUpdateUser(e.target.result);
    };
    reader.readAsDataURL(file);
  } else {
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

function showUserDetails(user) {
  alert(`
Name: ${user.first_name} ${user.last_name}
Email: ${user.email}
Job: ${user.job || 'N/A'}
  `);
}

// Initial render
renderUserList();
