import './style.css';
import { getAllTickets, createTicket, updateTicket, deleteTicketById, getTicketById } from './api.js';
import { showTickets, showDescription } from './ui.js';
import { initModals, openCreateModal, openEditModal, openDeleteModal, closeModal, closeDeleteModal } from './modal.js';

const ticketsList = document.getElementById('tickets-list');
const addBtn = document.querySelector('.add-ticket-btn');

function loadTickets() {
  getAllTickets()
    .then(tickets => {
      showTickets(tickets, ticketsList, {
        onToggleStatus: toggleStatus,
        onShowDescription: showDescription,
        onEdit: openEditModal,
        onDelete: openDeleteModal
      });
    })
    .catch(error => {
      console.log('Ошибка загрузки тикетов:', error);
    });
}

function toggleStatus(id) {
  getTicketById(id)
    .then(ticket => {
      return updateTicket(id, { status: !ticket.status });
    })
    .then(() => loadTickets())
    .catch(error => console.log('Ошибка смены статуса:', error));
}

function saveTicket(name, description, id) {
  if (!name) {
    alert('Введите краткое описание');
    return;
  }
  
  if (!id) {
    createTicket(name, description)
      .then(() => { closeModal(); loadTickets(); })
      .catch(error => console.log('Ошибка создания тикета:', error));
  } else {
    updateTicket(id, { name, description })
      .then(() => { closeModal(); loadTickets(); })
      .catch(error => console.log('Ошибка обновления тикета:', error));
  }
}

function confirmDelete(id) {
  if (!id) return;
  
  deleteTicketById(id)
    .then(() => { closeDeleteModal(); loadTickets(); })
    .catch(error => console.log('Ошибка удаления тикета:', error));
}

// Инициализация модалок
initModals({
  onSave: saveTicket,
  onConfirmDelete: confirmDelete
});

addBtn.addEventListener('click', openCreateModal);
loadTickets();
