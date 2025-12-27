const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ================= FILE PATHS =================
const postsPath = path.join(__dirname, 'data', 'posts.json');
const categoriesPath = path.join(__dirname, 'data', 'categories.json');

// ================= HELPERS =================
const readData = async (filePath) => {
  try {
    await fs.access(filePath);
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    if (error instanceof SyntaxError) return [];
    throw error;
  }
};

const writeData = async (filePath, data) => {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};

// ================= INIT DATA =================
const initializeData = async () => {
  await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });

  try { await fs.access(postsPath); }
  catch { await writeData(postsPath, []); }

  try { await fs.access(categoriesPath); }
  catch {
    await writeData(categoriesPath, [
      { id: 1, name: 'Technology' },
      { id: 2, name: 'Programming' },
      { id: 3, name: 'Design' },
      { id: 4, name: 'Business' },
      { id: 5, name: 'Lifestyle' }
    ]);
  }
};

// ================= ROUTES =================

// 🔥 SEARCH POSTS (MUST BE ABOVE :id)
app.get('/api/posts/search', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    console.log(`Searching posts for: "${q}"`);
    const posts = await readData(postsPath);

    const results = posts
      .filter(p => p.published)
      .filter(p =>
        p.title?.toLowerCase().includes(q.toLowerCase()) ||
        p.content?.toLowerCase().includes(q.toLowerCase()) ||
        p.category?.toLowerCase().includes(q.toLowerCase()) ||
        p.tags?.some(t => t.toLowerCase().includes(q.toLowerCase()))
      );

    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Error searching posts' });
  }
});

// Get all published posts
app.get('/api/posts', async (req, res) => {
  const posts = await readData(postsPath);
  res.json(posts.filter(p => p.published));
});

// Get all posts (admin)
app.get('/api/posts/all', async (req, res) => {
  const posts = await readData(postsPath);
  res.json(posts);
});

// Get single post (AFTER SEARCH)
app.get('/api/posts/:id', async (req, res) => {
  const posts = await readData(postsPath);
  const post = posts.find(p => p.id === req.params.id);

  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }

  res.json(post);
});

// Create post
app.post('/api/posts', async (req, res) => {
  const posts = await readData(postsPath);

  const newPost = {
    id: uuidv4(),
    title: req.body.title,
    content: req.body.content,
    category: req.body.category,
    tags: req.body.tags || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    published: req.body.published || false,
    featuredImage: req.body.featuredImage || null
  };

  posts.push(newPost);
  await writeData(postsPath, posts);
  res.status(201).json(newPost);
});

// Update post
app.put('/api/posts/:id', async (req, res) => {
  const posts = await readData(postsPath);
  const index = posts.findIndex(p => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  posts[index] = {
    ...posts[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  await writeData(postsPath, posts);
  res.json(posts[index]);
});

// Delete post
app.delete('/api/posts/:id', async (req, res) => {
  const posts = await readData(postsPath);
  const updated = posts.filter(p => p.id !== req.params.id);

  if (posts.length === updated.length) {
    return res.status(404).json({ message: 'Post not found' });
  }

  await writeData(postsPath, updated);
  res.json({ message: 'Post deleted' });
});

// Category filter
app.get('/api/posts/category/:category', async (req, res) => {
  const posts = await readData(postsPath);
  res.json(
    posts.filter(
      p => p.published &&
      p.category.toLowerCase() === req.params.category.toLowerCase()
    )
  );
});

// Tag filter
app.get('/api/posts/tag/:tag', async (req, res) => {
  const posts = await readData(postsPath);
  res.json(
    posts.filter(
      p => p.published &&
      p.tags.some(t => t.toLowerCase() === req.params.tag.toLowerCase())
    )
  );
});

// Categories
app.get('/api/categories', async (req, res) => {
  const categories = await readData(categoriesPath);
  res.json(categories);
});

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Catch-all
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ================= START SERVER =================
initializeData().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
