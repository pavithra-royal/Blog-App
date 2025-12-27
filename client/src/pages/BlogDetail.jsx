import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import blogService from '../services/blogService';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import './BlogDetail.css';

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      
      try {
        const data = await blogService.getPostById(id);
        setPost(data);
      } catch (err) {
        console.error('Error fetching post detail:', err);
        setError('Failed to fetch post. It may not exist or has been removed.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleDeletePost = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await blogService.deletePost(id);
        navigate('/');
      } catch (err) {
        console.error('Error deleting post:', err);
        setError('Failed to delete post. Please try again.');
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) return <LoadingSpinner />;
  if (error || !post) return <div className="error-message">{error || 'Post not found'}</div>;

  // Convert markdown to HTML
  const markdownHtml = DOMPurify.sanitize(marked(post.content));

  return (
    <div className="blog-detail">
      <div className="container">
        <div className="blog-header">
          <Link to="/" className="back-link">← Back to Home</Link>
          <h1 className="blog-title">{post.title}</h1>
          <div className="blog-meta">
            <span className="blog-category">{post.category}</span>
            <span className="blog-date">Published on {formatDate(post.createdAt)}</span>
            {post.updatedAt !== post.createdAt && (
              <span className="blog-updated">Updated on {formatDate(post.updatedAt)}</span>
            )}
          </div>
          <div className="blog-tags">
            {post.tags.map((tag, index) => (
              <span key={index} className="tag">
                <Link to={`/tag/${tag}`}>{tag}</Link>
              </span>
            ))}
          </div>
          
          {isAuthenticated && isAdmin && (
            <div className="blog-actions">
              <Link to={`/edit/${post.id}`} className="btn btn-secondary">Edit Post</Link>
              <button className="btn btn-danger" onClick={handleDeletePost}>Delete Post</button>
            </div>
          )}
        </div>
        
        {post.featuredImage && (
          <div className="blog-featured-image">
            <img src={post.featuredImage} alt={post.title} />
          </div>
        )}
        
        <div 
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: markdownHtml }}
        />
      </div>
    </div>
  );
};

export default BlogDetail;