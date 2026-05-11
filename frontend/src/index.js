import './style.css';

const serverUrl = 'http://localhost:3000';

const ticketsList = document.getElementById('tickets-list');
const addBtn = document.querySelector('.add-ticket-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const ticketNameInput = document.getElementById('ticket-name');
const ticketDescriptionInput = document.getElementById('ticket-description');
const modalCancel = document.getElementById('modal-cancel');
const modalOk = document.getElementById('modal-ok');
const deleteModalOverlay = document.getElementById('delete-modal-overlay');
const deleteCancel = document.getElementById('delete-cancel');
const deleteOk = document.getElementById('delete-ok');

let currentTicketId = null;
let deleteTicketId = null;

function loadTickets() {
  fetch(serverUrl + '/?method=allTickets')
    .then(response => response.json())
    .then(tickets => {
      showTickets(tickets);
    })
    .catch(error => {
      console.log('Ошибка загрузки тикетов:', error);
    });
}

function showTickets(tickets) {
  ticketsList.innerHTML = '';
  
  tickets.forEach(ticket => {
    const ticketDiv = document.createElement('div');
    ticketDiv.className = 'ticket';
    ticketDiv.innerHTML = `
    <div class="ticket-status ${ticket.status ? 'done' : ''}" data-id="${ticket.id}"></div>
    <div class="ticket-body">
    <div class="ticket-name">${ticket.name}</div>
    <div class="ticket-description" id="desc-${ticket.id}"></div>
    </div>
    <div class="ticket-time">${formatDate(ticket.created)}</div>
    <div class="ticket-actions">
    <button class="edit-btn" data-id="${ticket.id}">✎</button>
    <button class="delete-btn" data-id="${ticket.id}">✘</button>
    </div>
    `;
    
    const statusDiv = ticketDiv.querySelector('.ticket-status');
    statusDiv.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleStatus(ticket.id);
    });
    
    const bodyDiv = ticketDiv.querySelector('.ticket-body');
    bodyDiv.addEventListener('click', () => {
      showDescription(ticket.id);
    });
    
    const editBtn = ticketDiv.querySelector('.edit-btn');
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(ticket.id);
    });
    
    const deleteBtn = ticketDiv.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeleteModal(ticket.id);
    });
    
    ticketsList.appendChild(ticketDiv);
  });
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return day + '.' + month + '.' + year + ' ' + hours + ':' + minutes;
}

function toggleStatus(id) {
  fetch(serverUrl + '/?method=ticketById&id=' + id)
    .then(response => response.json())
    .then(ticket => {
      const newStatus = !ticket.status;
      
      return fetch(serverUrl + '/?method=updateById&id=' + id, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
    })
    .then(() => {
      loadTickets();
    })
    .catch(error => {
      console.log('Ошибка смены статуса:', error);
    });
}

function showDescription(id) {
  const descDiv = document.getElementById('desc-' + id);
  
  if (descDiv.classList.contains('show')) {
    descDiv.classList.remove('show');
    return;
  }

  if (descDiv.textContent) {
    descDiv.classList.add('show');
    return;
  }
  
  fetch(serverUrl + '/?method=ticketById&id=' + id)
    .then(response => response.json())
    .then(ticket => {
      descDiv.textContent = ticket.description || 'Нет описания';
      descDiv.classList.add('show');
    })
    .catch(error => {
      console.log('Ошибка загрузки описания:', error);
    });
}

function openCreateModal() {
  currentTicketId = null;
  modalTitle.textContent = 'Добавить тикет';
  ticketNameInput.value = '';
  ticketDescriptionInput.value = '';
  modalOverlay.classList.add('show');
}

function openEditModal(id) {
  currentTicketId = id;
  modalTitle.textContent = 'Изменить тикет';
  
  fetch(serverUrl + '/?method=ticketById&id=' + id)
    .then(response => response.json())
    .then(ticket => {
      ticketNameInput.value = ticket.name;
      ticketDescriptionInput.value = ticket.description || '';
      modalOverlay.classList.add('show');
    })
    .catch(error => {
      console.log('Ошибка загрузки тикета:', error);
    });
}

function closeModal() {
  modalOverlay.classList.remove('show');
  currentTicketId = null;
}

function saveTicket() {
  const name = ticketNameInput.value.trim();
  const description = ticketDescriptionInput.value.trim();
  
  if (!name) {
    alert('Введите краткое описание');
    return;
  }
  
  if (!currentTicketId) {
    fetch(serverUrl + '/?method=createTicket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description })
    })
      .then(response => response.json())
      .then(() => {
        closeModal();
        loadTickets();
      })
      .catch(error => {
        console.log('Ошибка создания тикета:', error);
      });
  } else {
    fetch(serverUrl + '/?method=updateById&id=' + currentTicketId, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description })
    })
      .then(() => {
        closeModal();
        loadTickets();
      })
      .catch(error => {
        console.log('Ошибка обновления тикета:', error);
      });
  }
}

function openDeleteModal(id) {
  deleteTicketId = id;
  deleteModalOverlay.classList.add('show');
}

function closeDeleteModal() {
  deleteModalOverlay.classList.remove('show');
  deleteTicketId = null;
}

function deleteTicket() {
  if (!deleteTicketId) return;
  
  fetch(serverUrl + '/?method=deleteById&id=' + deleteTicketId)
    .then(() => {
      closeDeleteModal();
      loadTickets();
    })
    .catch(error => {
      console.log('Ошибка удаления тикета:', error);
    });
}

addBtn.addEventListener('click', openCreateModal);
modalCancel.addEventListener('click', closeModal);
modalOk.addEventListener('click', saveTicket);
deleteCancel.addEventListener('click', closeDeleteModal);
deleteOk.addEventListener('click', deleteTicket);

modalOverlay.addEventListener('click', function(e) {
  if (e.target === modalOverlay) {
    closeModal();
  }
});

deleteModalOverlay.addEventListener('click', function(e) {
  if (e.target === deleteModalOverlay) {
    closeDeleteModal();
  }
});

loadTickets();