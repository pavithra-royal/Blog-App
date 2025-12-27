// src/pages/TagPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import blogService from '../services/blogService';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import './TagPage.css';

const TagPage = () => {
  const { tag } = useParams();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPostsByTag = async () => {
      if (!tag) return;
      
      try {
        const data = await blogService.getPostsByTag(tag);
        setPosts(data);
      } catch (err) {
        setError('Failed to fetch posts for this tag. Please try again later.');
        console.error('Error fetching posts by tag:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPostsByTag();
  }, [tag]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="tag-page">
      <div className="container">
        <div className="page-header">
          <h1>Tag: {tag}</h1>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
        
        {posts.length === 0 ? (
          <div className="no-posts">
            <h2>No posts with this tag</h2>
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

export default TagPage;