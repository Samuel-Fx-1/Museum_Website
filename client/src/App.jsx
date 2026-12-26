import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import AiCuratorChat from './components/AiCuratorChat';
import Home from './pages/Home';
import ArtworkViewer from './pages/ArtworkViewer';
import Bookmarks from './pages/Bookmarks';
import About from './pages/About';

// Open each new page at the top, so a card clicked low in the gallery starts at the title.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <div className="viewport-min bg-background text-text">
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/artwork/:slug" element={<ArtworkViewer />} />
        <Route path="/bookmarks" element={<Bookmarks />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AiCuratorChat />
    </div>
  );
}
