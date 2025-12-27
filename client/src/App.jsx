import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ServerStatus from './components/ServerStatus';
import Home from './pages/Home';
import BlogDetail from './pages/BlogDetail';
import CreateEditPost from './pages/CreateEditPost';
import CategoryPage from './pages/CategoryPage';
import TagPage from './pages/TagPage';
import SearchResults from './pages/SearchResults';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="app-container">
            <Header />
            <main className="main-content">
              <ServerStatus />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/blog/:id" element={<BlogDetail />} />
                <Route path="/create" element={<CreateEditPost />} />
                <Route path="/edit/:id" element={<CreateEditPost />} />
                <Route path="/category/:category" element={<CategoryPage />} />
                <Route path="/tag/:tag" element={<TagPage />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;