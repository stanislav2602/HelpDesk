const serverUrl = 'http://localhost:3000';

function fetchData(url, options) {
  return fetch(url, options)
    .then(response => {
      if (!response.ok && response.status !== 204) {
        throw new Error('Ошибка HTTP: ' + response.status);
      }
      if (response.status === 204) return null;
      return response.json();
    });
}

export function getAllTickets() {
  return fetchData(serverUrl + '/?method=allTickets');
}

export function getTicketById(id) {
  return fetchData(serverUrl + '/?method=ticketById&id=' + id);
}

export function createTicket(name, description) {
  return fetchData(serverUrl + '/?method=createTicket', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description })
  });
}

export function updateTicket(id, data) {
  return fetchData(serverUrl + '/?method=updateById&id=' + id, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export function deleteTicketById(id) {
  return fetchData(serverUrl + '/?method=deleteById&id=' + id);
}