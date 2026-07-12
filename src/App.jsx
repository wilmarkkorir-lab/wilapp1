import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Chats from './pages/Chats';
import Chat from './pages/Chat';
import News from './pages/News';
import Explore from './pages/Explore';
import SearchResults from './pages/SearchResults';
import Stories from './pages/Stories';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/feed" className="nav-brand">WilApp</Link>
        <form className="nav-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search WilApp"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </div>
      <div className="nav-center">
        <Link to="/feed" className="nav-tab">🏠</Link>
        <Link to="/explore" className="nav-tab">🧭</Link>
        <Link to="/news" className="nav-tab">📰</Link>
        <Link to="/stories" className="nav-tab">📖</Link>
        <Link to="/chats" className="nav-tab">💬</Link>
      </div>
      <div className="nav-right">
        <Link to={`/profile/${user?.id}`} className="nav-user">
          <img src={user?.profile_picture || 'https://via.placeholder.com/36'} className="nav-avatar" alt="" />
        </Link>
        <button className="nav-btn" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
};

const Page = ({ children }) => (
  <div className="app-layout">
    <Navbar />
    <main className="main-content">{children}</main>
  </div>
);

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/feed" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/feed" /> : <Register />} />
      <Route
        path="/feed"
        element={<PrivateRoute><Page><Feed /></Page></PrivateRoute>}
      />
      <Route
        path="/profile/:id"
        element={<PrivateRoute><Page><Profile /></Page></PrivateRoute>}
      />
      <Route
        path="/chats"
        element={<PrivateRoute><Page><Chats /></Page></PrivateRoute>}
      />
      <Route
        path="/chats/:id"
        element={<PrivateRoute><Page><Chat /></Page></PrivateRoute>}
      />
      <Route
        path="/explore"
        element={<PrivateRoute><Page><Explore /></Page></PrivateRoute>}
      />
      <Route
        path="/news"
        element={<PrivateRoute><Page><News /></Page></PrivateRoute>}
      />
      <Route
        path="/stories"
        element={<PrivateRoute><Page><Stories /></Page></PrivateRoute>}
      />
      <Route
        path="/search"
        element={<PrivateRoute><Page><SearchResults /></Page></PrivateRoute>}
      />
      <Route path="/" element={<Navigate to="/feed" />} />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <Router>
      <AppRoutes />
    </Router>
  </AuthProvider>
);

export default App;
