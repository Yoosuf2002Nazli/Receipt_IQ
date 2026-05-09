const API = window.BOOKSHOP_API_BASE;

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.error || `Request failed: ${response.status}`);
  }
  return data;
}

function value(id) {
  return document.getElementById(id).value;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function setJson(id, data) {
  document.getElementById(id).textContent = JSON.stringify(data, null, 2);
}

async function registerUser() {
  try {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: value('name'), email: value('email'), password: value('password') })
    });
    setText('authResult', `Registered user #${data.id}`);
  } catch (error) {
    setText('categoryResult', error.message);
  }
}

async function loginUser() {
  try {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: value('email'), password: value('password') })
    });
    setText('authResult', `Logged in as ${data.email}, token: ${data.token}`);
  } catch (error) {
    setText('categoryResult', error.message);
  }
}

async function loadCategories() {
  const list = document.getElementById('categoryList');
  list.innerHTML = '';
  try {
    const categories = await request('/categories');
    categories.forEach(c => {
      const li = document.createElement('li');
      li.textContent = `#${c.id} - ${c.name}`;
      list.appendChild(li);
    });
  } catch (error) {
    setText('bookResult', error.message);
  }
}

async function createCategory() {
  try {
    await request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name: value('categoryName') })
    });
    await loadCategories();
  } catch (error) {
    setText('bookResult', error.message);
  }
}

async function loadBooks() {
  const list = document.getElementById('bookList');
  list.innerHTML = '';
  try {
    const books = await request('/books');
    books.forEach(b => {
      const li = document.createElement('li');
      li.textContent = `#${b.id} ${b.title} by ${b.author} | $${b.price} | stock ${b.stock} | category ${b.category?.name ?? '-'}`;
      list.appendChild(li);
    });
  } catch (error) {
    setText('authResult', error.message);
  }
}

async function createBook() {
  try {
    await request('/books', {
      method: 'POST',
      body: JSON.stringify({
        title: value('bookTitle'),
        author: value('bookAuthor'),
        isbn: value('bookIsbn'),
        price: Number(value('bookPrice')),
        stock: Number(value('bookStock')),
        categoryId: Number(value('bookCategoryId')),
      })
    });
    await loadBooks();
  } catch (error) {
    setText('authResult', error.message);
  }
}

async function addToCart() {
  try {
    const result = await request('/cart/items', {
      method: 'POST',
      body: JSON.stringify({
        userId: Number(value('userId')),
        bookId: Number(value('cartBookId')),
        quantity: Number(value('cartQty')),
      })
    });
    setJson('cartOrderOutput', result);
  } catch (error) {
    setJson('cartOrderOutput', { error: error.message });
  }
}

async function loadCart() {
  try {
    const data = await request(`/cart?userId=${Number(value('userId'))}`);
    setJson('cartOrderOutput', data);
  } catch (error) {
    setJson('cartOrderOutput', { error: error.message });
  }
}

async function placeOrder() {
  try {
    const data = await request(`/orders/place?userId=${Number(value('userId'))}`, { method: 'POST' });
    setJson('cartOrderOutput', data);
  } catch (error) {
    setJson('cartOrderOutput', { error: error.message });
  }
}

async function loadOrders() {
  try {
    const data = await request(`/orders?userId=${Number(value('userId'))}`);
    setJson('cartOrderOutput', data);
  } catch (error) {
    setJson('cartOrderOutput', { error: error.message });
  }
}

loadCategories();
loadBooks();
