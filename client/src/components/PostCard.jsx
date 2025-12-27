// src/components/PostCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import './PostCard.css';

const PostCard = ({ post }) => {
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Create a short excerpt from the content
  const createExcerpt = (content, maxLength = 150) => {
    // Remove markdown syntax
    const plainText = content
      .replace(/#{1,6}\s+/g, '') // Headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
      .replace(/\*(.*?)\*/g, '$1') // Italics
      .replace(/`(.*?)`/g, '$1') // Inline code
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // Images
      .replace(/```[\s\S]*?```/g, '') // Code blocks
      .replace(/`([^`]*)`/g, '$1') // Inline code
      .replace(/\n+/g, ' ') // Newlines to spaces
      .trim();
    
    if (plainText.length <= maxLength) return plainText;
    return plainText.substring(0, maxLength).trim() + '...';
  };

  return (
    <div className="post-card">
      {post.featuredImage && (
        <div className="post-card-image">
          <img src={post.featuredImage} alt={post.title} />
        </div>
      )}
      <div className="post-card-content">
        <div className="post-card-meta">
          <span className="post-category">{post.category}</span>
          <span className="post-date">{formatDate(post.createdAt)}</span>
        </div>
        <h3 className="post-card-title">
          <Link to={`/blog/${post.id}`}>{post.title}</Link>
        </h3>
        <p className="post-card-excerpt">{createExcerpt(post.content)}</p>
        <div className="post-card-tags">
          {post.tags.map((tag, index) => (
            <span key={index} className="tag">
              <Link to={`/tag/${tag}`}>{tag}</Link>
            </span>
          ))}
        </div>
        <Link to={`/blog/${post.id}`} className="read-more">
          Read More
        </Link>
      </div>
    </div>
  );
};

export default PostCard;