const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = path.join(__dirname, 'products.json');

function readProducts() {
  try {
    const raw = fs.readFileSync(DATA_FILE);
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}

// Get all products
app.get('/api/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

// Get product by id
app.get('/api/products/:id', (req, res) => {
  const products = readProducts();
  const p = products.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({error: 'Not found'});
  res.json(p);
});

// Create product
app.post('/api/products', (req, res) => {
  const products = readProducts();
  const newProduct = {
    id: Date.now().toString(),
    name: req.body.name || 'Untitled',
    price: req.body.price || '',
    image: req.body.image || '',
    link: req.body.link || ''
  };
  products.unshift(newProduct);
  writeProducts(products);
  res.json(newProduct);
});

// Update product
app.put('/api/products/:id', (req, res) => {
  const products = readProducts();
  const idx = products.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({error:'Not found'});
  products[idx] = { ...products[idx], ...req.body };
  writeProducts(products);
  res.json(products[idx]);
});

// Delete product
app.delete('/api/products/:id', (req, res) => {
  let products = readProducts();
  const before = products.length;
  products = products.filter(x => x.id !== req.params.id);
  writeProducts(products);
  res.json({ deleted: before - products.length });
});

// Serve frontend static build if exists
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req,res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port', PORT));
