import React, { useState, useEffect } from 'react';
import blogService from '../services/blogService';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import UserProfile from '../components/UserProfile';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await blogService.getAllPosts();
        // Sort by creation date (newest first)
        const sortedPosts = [...data].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setPosts(sortedPosts);
      } catch (err) {
        console.error('Error in fetchPosts:', err);
        // Use the user-friendly error message if available
        const errorMessage = err.userMessage || 'Failed to fetch posts. Please try again later.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="home-page">
      <div className="container">
        {isAuthenticated && <UserProfile />}
        
        <div className="page-header">
          <h1>Latest Blog Posts</h1>
          <SearchBar />
        </div>
        
        {posts.length === 0 ? (
          <div className="no-posts">
            <h2>No posts available</h2>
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

export default Home;