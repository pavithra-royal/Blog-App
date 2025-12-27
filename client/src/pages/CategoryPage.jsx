// src/pages/CategoryPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import blogService from '../services/blogService';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import './CategoryPage.css';

const CategoryPage = () => {
  const { category } = useParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPostsByCategory = async () => {
      if (!category) return;
      
      try {
        const data = await blogService.getPostsByCategory(category);
        setPosts(data);
      } catch (err) {
        setError('Failed to fetch posts for this category. Please try again later.');
        console.error('Error fetching posts by category:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPostsByCategory();
  }, [category]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="category-page">
      <div className="container">
        <div className="page-header">
          <h1>Category: {category}</h1>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
        
        {posts.length === 0 ? (
          <div className="no-posts">
            <h2>No posts in this category</h2>
            <p>Check back later for new content!</p>
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;