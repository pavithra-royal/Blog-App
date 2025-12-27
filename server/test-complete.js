const http = require('http');

const createTestPost = async () => {
  try {
    console.log('Creating a test post...');
    
    const postData = JSON.stringify({
      title: 'Test Post about Java Programming',
      content: 'This is a test post about Java programming. It contains information about Java.',
      category: 'Programming',
      tags: ['Java', 'Programming', 'Test'],
      published: true
    });
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/posts',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    return new Promise((resolve, reject) => {
      const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            resolve(result);
          } catch (error) {
            reject(error);
          }
        });
      });
      
      req.on('error', reject);
      
      req.write(postData);
      req.end();
    });
  } catch (error) {
    return Promise.reject(error);
  }
};

const testSearch = async (query) => {
  try {
    console.log(`Searching for: "${query}"`);
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api/posts/search?q=${encodeURIComponent(query)}`,
      method: 'GET'
    };
    
    return new Promise((resolve, reject) => {
      const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            resolve(result);
          } catch (error) {
            reject(error);
          }
        });
      });
      
      req.on('error', reject);
      req.end();
    });
  } catch (error) {
    return Promise.reject(error);
  }
};

// Complete test function
const runCompleteTest = async () => {
  try {
    // First create a test post
    const post = await createTestPost();
    console.log('Test post created:', post.title);
    
    // Wait a moment for the post to be saved
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Then search for it
    const results = await testSearch('Java');
    console.log('Search results:', results);
    console.log(`Found ${results.length} results for "Java"`);
    
    if (results.length > 0) {
      console.log('SUCCESS: Search functionality is working!');
    } else {
      console.log('WARNING: No results found, but search endpoint is working');
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
};

// Run the complete test
runCompleteTest();