import { getTicketById } from './api.js';

export function showTickets(tickets, container, callbacks) {
  container.innerHTML = '';
  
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
      callbacks.onToggleStatus(ticket.id);
    });
    
    const bodyDiv = ticketDiv.querySelector('.ticket-body');
    bodyDiv.addEventListener('click', () => {
      callbacks.onShowDescription(ticket.id);
    });
    
    const editBtn = ticketDiv.querySelector('.edit-btn');
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onEdit(ticket.id);
    });
    
    const deleteBtn = ticketDiv.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onDelete(ticket.id);
    });
    
    container.appendChild(ticketDiv);
  });
}

export function formatDate(timestamp) {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return day + '.' + month + '.' + year + ' ' + hours + ':' + minutes;
}

export function showDescription(id) {
  const descDiv = document.getElementById('desc-' + id);
  
  if (descDiv.classList.contains('show')) {
    descDiv.classList.remove('show');
    return;
  }

  if (descDiv.textContent) {
    descDiv.classList.add('show');
    return;
  }
  
  getTicketById(id)
    .then(ticket => {
      descDiv.textContent = ticket.description || 'Нет описания';
      descDiv.classList.add('show');
    })
    .catch(error => {
      console.log('Ошибка загрузки описания:', error);
    });
}