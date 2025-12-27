import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import blogService from '../services/blogService';
import LoadingSpinner from '../components/LoadingSpinner';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Get all posts including drafts
        const data = await blogService.getAllPosts(true);
        
        // Sort by update date (newest first)
        const sortedPosts = [...data].sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        setPosts(sortedPosts);
      } catch (err) {
        console.error('Error in AdminDashboard fetchPosts:', err);
        setError('Failed to fetch posts. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleDeletePost = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await blogService.deletePost(id);
        setPosts(posts.filter(post => post.id !== id));
      } catch (err) {
        console.error('Error in handleDeletePost:', err);
        setError('Failed to delete post. Please try again.');
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'published') return post.published;
    if (filter === 'draft') return !post.published;
    return true; // 'all'
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <Link to="/create" className="btn btn-primary">Create New Post</Link>
        </div>
        
        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>{posts.length}</h3>
            <p>Total Posts</p>
          </div>
          <div className="stat-card">
            <h3>{posts.filter(post => post.published).length}</h3>
            <p>Published</p>
          </div>
          <div className="stat-card">
            <h3>{posts.filter(post => !post.published).length}</h3>
            <p>Drafts</p>
          </div>
        </div>
        
        <div className="dashboard-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Posts
          </button>
          <button 
            className={`filter-btn ${filter === 'published' ? 'active' : ''}`}
            onClick={() => setFilter('published')}
          >
            Published
          </button>
          <button 
            className={`filter-btn ${filter === 'draft' ? 'active' : ''}`}
            onClick={() => setFilter('draft')}
          >
            Drafts
          </button>
        </div>
        
        <div className="posts-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="no-posts">No posts found</td>
                </tr>
              ) : (
                filteredPosts.map(post => (
                  <tr key={post.id}>
                    <td>
                      <Link to={`/blog/${post.id}`} className="post-title-link">
                        {post.title}
                      </Link>
                    </td>
                    <td>{post.category}</td>
                    <td>
                      <span className={`status ${post.published ? 'published' : 'draft'}`}>
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{formatDate(post.updatedAt)}</td>
                    <td className="actions">
                      <Link to={`/edit/${post.id}`} className="btn btn-sm">Edit</Link>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;