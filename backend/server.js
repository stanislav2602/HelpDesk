const express = require('express');
const app = express();

app.use(express.json());

let tickets = [];
let nextId = 1;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.all('/', (req, res) => {
  const { method } = req.query;
  
  if (method === 'allTickets') {
    const shortTickets = tickets.map(({ id, name, status, created }) => ({
      id, name, status, created
    }));
    return res.json(shortTickets);
  }
  
  if (method === 'ticketById') {
    const ticket = tickets.find(t => t.id == req.query.id);
    if (!ticket) {
      return res.status(404).json({ error: 'not found' });
    }
    return res.json(ticket);
  }
  
  if (method === 'createTicket') {
    const { name, description } = req.body;
    const ticket = {
      id: nextId++,
      name,
      description: description || '',
      status: false,
      created: Date.now()
    };
    tickets.push(ticket);
    return res.json(ticket);
  }
  
  if (method === 'updateById') {
    const id = req.query.id;
    const { name, description, status } = req.body;
    
    tickets = tickets.map(t => {
      if (t.id == id) {
        return {
          ...t,
          name: name !== undefined ? name : t.name,
          description: description !== undefined ? description : t.description,
          status: status !== undefined ? status : t.status
        };
      }
      return t;
    });
    
    const updated = tickets.find(t => t.id == id);
    return res.json(updated);
  }
  
  if (method === 'deleteById') {
    tickets = tickets.filter(t => t.id != req.query.id);
    return res.status(204).send();
  }
  
  res.status(400).json({ error: 'unknown method' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Сервер запущен на порту ' + PORT);
});