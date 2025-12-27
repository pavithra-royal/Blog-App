import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import blogService from '../services/blogService';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import './SearchResults.css';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const searchPosts = async () => {
      if (!query) {
        setPosts([]);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        const data = await blogService.searchPosts(query);
        setPosts(data);
      } catch (err) {
        console.error('Error in searchPosts:', err);
        // Use the user-friendly error message if available
        const errorMessage = err.userMessage || 'Failed to search posts. Please try again later.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    searchPosts();
  }, [query]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="search-results">
      <div className="container">
        <div className="page-header">
          <h1>Search Results</h1>
          <SearchBar />
        </div>
        
        {query && (
          <div className="search-info">
            {loading ? (
              <p>Searching for "{query}"...</p>
            ) : (
              <p>
                Found {posts.length} result{posts.length !== 1 ? 's' : ''} for "{query}"
              </p>
            )}
          </div>
        )}
        
        {!query ? (
          <div className="no-query">
            <h2>What would you like to search for?</h2>
            <p>Use the search bar above to find posts by title, content, or tags.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="no-results">
            <h2>No results found</h2>
            <p>Try searching with different keywords.</p>
            <Link to="/" className="btn btn-primary">Back to Home</Link>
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

export default SearchResults;