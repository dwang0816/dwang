import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Masthead from './layout/Masthead';
import Footer from './layout/Footer';
import Home from './pages/Home';
import { metaFor } from './data/pages';
import { applyMeta } from './layout/applyMeta';
import './layout/Page.css';

// Home ships in the main bundle because it is the landing page; the other
// routes load the first time they are visited.
const Projects = lazy(() => import('./pages/Projects'));
const Worlds = lazy(() => import('./pages/Worlds'));
const World = lazy(() => import('./pages/World'));
const Writing = lazy(() => import('./pages/Writing'));
const LateNightMeal = lazy(() => import('./pages/LateNightMeal'));
const Play = lazy(() => import('./pages/Play'));
const SoftMerge = lazy(() => import('./pages/SoftMerge'));
const PlantTurntable = lazy(() => import('./pages/PlantTurntable'));
const About = lazy(() => import('./pages/About'));

// Decoration waits until the page is idle, so it never delays the content.
const Backdrop = lazy(() => import('./layout/Backdrop'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Keeps the tab title in step with the page. World pages set their own. */
function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!pathname.startsWith('/worlds/')) applyMeta(metaFor(pathname));
  }, [pathname]);
  return null;
}

function useIdle(): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(() => setIdle(true));
    } else {
      const t = setTimeout(() => setIdle(true), 600);
      return () => clearTimeout(t);
    }
  }, []);
  return idle;
}

export default function App() {
  const idle = useIdle();
  return (
    <BrowserRouter>
      <ScrollToTop />
      <RouteMeta />
      {idle && (
        <Suspense fallback={null}>
          <Backdrop />
        </Suspense>
      )}
      <Masthead />
      <main>
        <Suspense fallback={<div className="page" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/worlds" element={<Worlds />} />
            <Route path="/worlds/:slug" element={<World />} />
            <Route path="/writing" element={<Writing />} />
            <Route path="/writing/late-night-meal-loop" element={<LateNightMeal />} />
            <Route path="/play" element={<Play />} />
            <Route path="/play/soft-merge" element={<SoftMerge />} />
            <Route path="/play/plant-turntable" element={<PlantTurntable />} />
            <Route path="/about" element={<About />} />
            <Route path="/highlights" element={<Home />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
