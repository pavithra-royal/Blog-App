import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import blogService from '../services/blogService';
import LoadingSpinner from '../components/LoadingSpinner';
import './CreateEditPost.css';

const CreateEditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [published, setPublished] = useState(false);
  const [featuredImage, setFeaturedImage] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await blogService.getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchPost = async () => {
      if (!isEditing || !id) return;
      
      try {
        const data = await blogService.getPostById(id);
        setTitle(data.title);
        setContent(data.content);
        setCategory(data.category);
        setTags(data.tags || []);
        setPublished(data.published);
        setFeaturedImage(data.featuredImage || '');
      } catch (err) {
        console.error('Error fetching post for editing:', err);
        setError('Failed to fetch post. It may not exist or has been removed.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const postData = {
        title,
        content,
        category,
        tags,
        published,
        featuredImage
      };

      if (isEditing && id) {
        await blogService.updatePost(id, postData);
      } else {
        await blogService.createPost(postData);
      }

      navigate('/admin');
    } catch (err) {
      console.error('Error saving post:', err);
      setError('Failed to save post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Convert markdown to HTML for preview
  const markdownHtml = DOMPurify.sanitize(marked(content));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="create-edit-post">
      <div className="container">
        <div className="post-editor-header">
          <h1>{isEditing ? 'Edit Post' : 'Create New Post'}</h1>
          <Link to="/admin" className="back-link">← Back to Dashboard</Link>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="post-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="tags">Tags</label>
            <div className="tags-input-container">
              <input
                type="text"
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tags and press Enter"
              />
              <div className="tags-list">
                {tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="featuredImage">Featured Image URL (optional)</label>
            <input
              type="text"
              id="featuredImage"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          
          <div className="form-group">
            <div className="editor-tabs">
              <button 
                type="button" 
                className={`tab-button ${!previewMode ? 'active' : ''}`}
                onClick={() => setPreviewMode(false)}
              >
                Write
              </button>
              <button 
                type="button" 
                className={`tab-button ${previewMode ? 'active' : ''}`}
                onClick={() => setPreviewMode(true)}
              >
                Preview
              </button>
            </div>
            
            {!previewMode ? (
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your post in Markdown..."
                required
                rows={15}
              />
            ) : (
              <div 
                className="markdown-preview"
                dangerouslySetInnerHTML={{ __html: markdownHtml }}
              />
            )}
          </div>
          
          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="published"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            <label htmlFor="published">Publish this post</label>
          </div>
          
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : (isEditing ? 'Update Post' : 'Create Post')}
            </button>
            <Link to="/admin" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditPost;