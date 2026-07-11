import { useState, useEffect } from 'react';
import './App.css';
import './themes.css';

// MOCK: Replace this with your actual Google Apps Script Web App URL
const GOOGLE_SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbzxxq_AeoMMtUfK2RzWhy4TAthCW-cLOc6_hBZPnrlfvo2Ojim-bKt9KEoCoqUzop71RQ/exec";

const CATEGORIES = ['confess', 'question', 'expose', 'gossip'];

const THEMES = [
  { id: 'default',        label: '🤖 Cyborg',        icon: '🤖' },
  { id: 'cherry-blossom', label: '🌸 Cherry Blossom', icon: '🌸' },
  { id: 'demon-slayer',   label: '⚔️  Demon Slayer',  icon: '⚔️' },
  { id: 'pokemon',        label: '⚡ Pokémon',         icon: '⚡' },
  { id: 'aesthetic',      label: '✨ Aesthetic',       icon: '✨' },
  { id: 'classroom',      label: '📚 Classroom',      icon: '📚' },
];

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('nw-theme') || 'default');
  const [themeOpen, setThemeOpen] = useState(false);

  // Composer state
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('confess');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [authorName, setAuthorName] = useState('');

  // Apply theme to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'default') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem('nw-theme', theme);
  }, [theme]);

  // Initial load
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    if (GOOGLE_SHEETS_API_URL !== "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
      try {
        setLoading(true);
        const response = await fetch(`${GOOGLE_SHEETS_API_URL}?action=getPosts`);
        const data = await response.json();
        if (data && data.posts) {
          setPosts(data.posts);
        }
      } catch (err) {
        console.error("Error fetching from Google Sheets:", err);
      } finally {
        setLoading(false);
      }
    } else {
      setPosts([
        {
          id: '1',
          content: 'This app looks sick 🔥',
          category: 'confess',
          author: 'Anonymous',
          timestamp: new Date().toISOString(),
          replies: [
            { id: '1-1', content: 'Right?? The neon is crazy 👽', author: 'CyberP', timestamp: new Date().toISOString(), replies: [] }
          ]
        }
      ]);
    }
  };

  const handlePostSubmit = async () => {
    if (!content.trim()) return;

    const newPost = {
      id: Date.now().toString(),
      content: content.trim(),
      category,
      author: isAnonymous ? 'Anonymous' : (authorName.trim() || 'Unknown User'),
      timestamp: new Date().toISOString(),
      replies: []
    };

    setPosts([newPost, ...posts]);
    setContent('');

    if (GOOGLE_SHEETS_API_URL !== "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
      try {
        await fetch(GOOGLE_SHEETS_API_URL, {
          method: 'POST',
          body: JSON.stringify({ action: 'addPost', post: newPost })
        });
      } catch (err) {
        console.error("Failed to sync to sheets:", err);
      }
    }
  };

  const handleReplySubmit = async (postId, replyContent, replyAuthor, isAnon) => {
    if (!replyContent.trim()) return;

    const newReply = {
      id: Date.now().toString(),
      content: replyContent.trim(),
      author: isAnon ? 'Anonymous' : (replyAuthor.trim() || 'Unknown User'),
      timestamp: new Date().toISOString(),
      replies: []
    };

    const updatedPosts = addReplyToTree(posts, postId, newReply);
    setPosts(updatedPosts);

    if (GOOGLE_SHEETS_API_URL !== "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
      try {
        await fetch(GOOGLE_SHEETS_API_URL, {
          method: 'POST',
          body: JSON.stringify({ action: 'addReply', postId, reply: newReply })
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const addReplyToTree = (items, targetId, reply) => {
    return items.map(item => {
      if (item.id === targetId) {
        return { ...item, replies: [...(item.replies || []), reply] };
      } else if (item.replies && item.replies.length > 0) {
        return { ...item, replies: addReplyToTree(item.replies, targetId, reply) };
      }
      return item;
    });
  };

  const currentTheme = THEMES.find(t => t.id === theme) || THEMES[0];

  return (
    <div className="app-container">
      <div className="scanline"></div>

      {/* Theme Switcher */}
      <div className="theme-switcher-wrapper">
        <button
          className="theme-toggle-btn"
          onClick={() => setThemeOpen(!themeOpen)}
          title="Change Theme"
        >
          <span className="theme-icon">{currentTheme.icon}</span>
          <span className="theme-label">THEME</span>
          <span className={`theme-arrow ${themeOpen ? 'open' : ''}`}>▾</span>
        </button>

        {themeOpen && (
          <div className="theme-panel animate-fade-in">
            <div className="theme-panel-title">✦ SELECT THEME ✦</div>
            {THEMES.map(t => (
              <button
                key={t.id}
                className={`theme-option ${theme === t.id ? 'selected' : ''}`}
                onClick={() => { setTheme(t.id); setThemeOpen(false); }}
              >
                <span className="theme-opt-icon">{t.icon}</span>
                <span className="theme-opt-label">{t.label}</span>
                {theme === t.id && <span className="theme-check">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <header className="header animate-fade-in">
        <h1 className="title-main">NEON WHISPERS</h1>
        <p className="title-sub">SECURE COMMS LINK ESTABLISHED</p>
      </header>

      <div className="composer-box animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="composer-controls">
          <div className="category-select">
            {CATEGORIES.map(c => (
              <button
                key={c}
                className={`cat-btn ${c} ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c.toUpperCase()}
              </button>
            ))}
          </div>

          <label className="anon-toggle">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
            />
            GHOST MODE (ANON)
          </label>
        </div>

        {!isAnonymous && (
          <input
            type="text"
            placeholder="ENTER ALIAS..."
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            style={{ marginBottom: '15px' }}
            maxLength={20}
          />
        )}

        <textarea
          className="post-textarea"
          placeholder="TRANSMIT DATA (TEXT & EMOJIS ONLY)..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={1000}
        />

        <div className="post-actions">
          <button className="primary glitch-hover" onClick={handlePostSubmit}>
            [ INIT TRANSMISSION ]
          </button>
        </div>
      </div>

      <div className="feed-container">
        {loading && <div style={{ textAlign: 'center', color: 'var(--neon-cyan)' }}>DECRYPTING SIGNAL...</div>}

        {posts.map((post, i) => (
          <PostNode
            key={post.id}
            post={post}
            level={0}
            onReply={handleReplySubmit}
            delay={0.2 + (i * 0.1)}
          />
        ))}
      </div>
    </div>
  );
}

function PostNode({ post, level, onReply, delay }) {
  const [showReplyComposer, setShowReplyComposer] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isAnon, setIsAnon] = useState(true);
  const [replyAuthor, setReplyAuthor] = useState('');

  const submitReply = () => {
    onReply(post.id, replyContent, replyAuthor, isAnon);
    setReplyContent('');
    setShowReplyComposer(false);
  };

  const isBasePost = level === 0;
  const cardClass = isBasePost ? 'post-card animate-fade-in' : 'reply-card';

  return (
    <div className={cardClass} style={{ animationDelay: `${delay}s`, marginLeft: level > 0 ? '0px' : '0' }}>
      <div className="post-header">
        <div className="post-meta">
          <span className={`post-author ${post.author === 'Anonymous' ? 'anon' : ''}`}>
            {post.author === 'Anonymous' ? '[UNKNOWN_USER]' : post.author}
          </span>
          {isBasePost && post.category && (
            <span className={`post-cat-badge ${post.category}`}>
              {post.category.toUpperCase()}
            </span>
          )}
        </div>
        <span style={{ opacity: 0.5 }}>{new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>

      <div className="post-body">
        {post.content}
      </div>

      <div className="post-footer">
        <button className="reply-btn" onClick={() => setShowReplyComposer(!showReplyComposer)}>
          {showReplyComposer ? 'CANCEL' : '> REPLY'}
        </button>
      </div>

      {showReplyComposer && (
        <div className="composer-reply animate-fade-in">
          <div className="composer-controls">
            <label className="anon-toggle" style={{ fontSize: '0.8rem' }}>
              <input type="checkbox" checked={isAnon} onChange={(e) => setIsAnon(e.target.checked)} />
              GHOST MODE
            </label>
            {!isAnon && (
              <input
                type="text"
                placeholder="ALIAS..."
                value={replyAuthor}
                onChange={(e) => setReplyAuthor(e.target.value)}
                style={{ width: 'auto', padding: '5px', fontSize: '0.8rem' }}
              />
            )}
          </div>
          <textarea
            placeholder="COMPILE RESPONSE..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
          />
          <div className="post-actions" style={{ marginTop: '10px' }}>
            <button className="accent glitch-hover" onClick={submitReply} style={{ fontSize: '0.8rem' }}>
              [ SEND ]
            </button>
          </div>
        </div>
      )}

      {post.replies && post.replies.length > 0 && (
        <div className="replies-section">
          {post.replies.map(reply => (
            <PostNode key={reply.id} post={reply} level={level + 1} onReply={onReply} delay={0} />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
