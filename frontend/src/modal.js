import { getTicketById } from './api.js';

let currentTicketId = null;
let deleteTicketId = null;

const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const ticketNameInput = document.getElementById('ticket-name');
const ticketDescriptionInput = document.getElementById('ticket-description');
const modalCancel = document.getElementById('modal-cancel');
const modalOk = document.getElementById('modal-ok');
const deleteModalOverlay = document.getElementById('delete-modal-overlay');
const deleteCancel = document.getElementById('delete-cancel');
const deleteOk = document.getElementById('delete-ok');

export function initModals(callbacks) {
  modalCancel.addEventListener('click', closeModal);
  modalOk.addEventListener('click', () => {
    const name = ticketNameInput.value.trim();
    const description = ticketDescriptionInput.value.trim();
    callbacks.onSave(name, description, currentTicketId);
  });
  
  deleteCancel.addEventListener('click', closeDeleteModal);
  deleteOk.addEventListener('click', () => {
    callbacks.onConfirmDelete(deleteTicketId);
  });
  
  modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) closeModal();
  });
  
  deleteModalOverlay.addEventListener('click', function(e) {
    if (e.target === deleteModalOverlay) closeDeleteModal();
  });
}

export function openCreateModal() {
  currentTicketId = null;
  modalTitle.textContent = 'Добавить тикет';
  ticketNameInput.value = '';
  ticketDescriptionInput.value = '';
  modalOverlay.classList.add('show');
}

export function openEditModal(id) {
  currentTicketId = id;
  modalTitle.textContent = 'Изменить тикет';
  
  getTicketById(id)
    .then(ticket => {
      ticketNameInput.value = ticket.name;
      ticketDescriptionInput.value = ticket.description || '';
      modalOverlay.classList.add('show');
    })
    .catch(error => {
      console.log('Ошибка загрузки тикета:', error);
    });
}

export function closeModal() {
  modalOverlay.classList.remove('show');
  currentTicketId = null;
}

export function openDeleteModal(id) {
  deleteTicketId = id;
  deleteModalOverlay.classList.add('show');
}

export function closeDeleteModal() {
  deleteModalOverlay.classList.remove('show');
  deleteTicketId = null;
}