const fs = require('fs').promises;
const path = require('path');

const postsPath = path.join(__dirname, 'data', 'posts.json');
const categoriesPath = path.join(__dirname, 'data', 'categories.json');

async function initializeData() {
  try {
    console.log('Creating data directory...');
    await fs.mkdir(path.join(__dirname, 'data'), { recursive: true });
    
    console.log('Creating posts.json with empty array...');
    await fs.writeFile(postsPath, JSON.stringify([], null, 2));
    
    console.log('Creating categories.json with default categories...');
    const defaultCategories = [
      { id: 1, name: 'Technology' },
      { id: 2, name: 'Programming' },
      { id: 3, name: 'Design' },
      { id: 4, name: 'Business' },
      { id: 5, name: 'Lifestyle' }
    ];
    await fs.writeFile(categoriesPath, JSON.stringify(defaultCategories, null, 2));
    
    console.log('Data initialization complete!');
  } catch (error) {
    console.error('Error initializing data:', error);
    process.exit(1);
  }
}

initializeData();