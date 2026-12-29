import React, { useState, useEffect, Suspense, lazy } from "react";
import { AnimatePresence } from "framer-motion";
import { Compass, FileText } from "lucide-react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./assets/css/index.css";

import FluidCursor from "./components/FluidCursor";
import LoadingScreen from "./components/LoadingScreen";
import NoWebGL from "./components/NoWebGL";
import OpeningHeroOverlay from "./components/ui3d/OpeningHeroOverlay";
import JourneyHUD from "./components/ui3d/JourneyHUD";
import WorldOverlay from "./components/ui3d/WorldOverlay";
import JourneyMenu from "./components/ui3d/JourneyMenu";
import DiscoveryJournalModal from "./components/ui3d/DiscoveryJournalModal";
import SunoMusicPlayer from "./components/ui3d/SunoMusicPlayer";
import { journeyStore } from "./components/game/journeyStore";
import { audioEngine } from "./utils/audio";

const Scene = lazy(() => import("./components/Scene"));
const Experience = lazy(() => import("./pages/Experience/Experience"));
const Contact = lazy(() => import("./pages/Contact/Contact"));
const Projects = lazy(() => import("./pages/Projects/Projects"));
const Header = lazy(() => import("./pages/Header/Header"));
const Hero = lazy(() => import("./pages/Hero/Hero"));
const Skills = lazy(() => import("./pages/Skills/Skills"));
const Education = lazy(() => import("./pages/Education/Education"));

function checkWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const location = useLocation();
  const [isOnePage] = useState(false);
  const [webglSupported] = useState(checkWebGL);
  const [viewMode, setViewMode] = useState(() =>
    location.pathname !== "/" ? "full" : "3d"
  );
  const [isLoading, setIsLoading] = useState(() => location.pathname === "/");
  // Subscribe only to phase transitions so high-frequency riding telemetry never re-renders App
  const [phase, setPhase] = useState(() => journeyStore.getState().phase);

  useEffect(() => {
    if (viewMode === "3d") {
      audioEngine.setupAutoUnlock();
      // Preload 3D scene bundle while preloader animates
      import("./components/Scene");
    } else {
      audioEngine.disable();
    }
  }, [viewMode]);

  useEffect(() => {
    return journeyStore.subscribe((state) => {
      setPhase((prev) => (prev === state.phase ? prev : state.phase));
    });
  }, []);

  const handlePreloaderComplete = () => {
    setIsLoading(false);
    audioEngine.enable();
    journeyStore.setState({ soundEnabled: true });
  };

  const handleStartJourney = () => {
    audioEngine.enable();
    journeyStore.startMounting();
  };

  const switchViewMode = (nextMode) => {
    if (nextMode === "full") {
      audioEngine.disable();
      setIsLoading(false);
    } else {
      audioEngine.enable();
    }
    setViewMode(nextMode);
  };

  const showSwitcher = viewMode === "full" || !isLoading;

  return (
    <>
      {/* Only run the secondary 2D fluid WebGL overlay in Full Portfolio mode so it doesn't compete with the 3D WebGL scene */}
      {viewMode === "full" && <FluidCursor />}

      {/* Floating Mode Switcher: 3D Journey <-> Existing Full Portfolio */}
      {showSwitcher && (
        <div
          className={`fixed z-[700] flex items-center bg-[#0a0f1d]/85 border border-sky-400/30 rounded-full p-1 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.5)] ${
            viewMode === "3d"
              ? "top-[18px] left-1/2 -translate-x-1/2"
              : "top-16 right-3 md:top-4 md:right-5"
          }`}
        >
          <button
            type="button"
            onClick={() => switchViewMode("3d")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === "3d"
                ? "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-md"
                : "text-white/70 hover:text-white"
            }`}
          >
            <Compass size={13} />
            <span>3D Journey</span>
          </button>

          <button
            type="button"
            onClick={() => switchViewMode("full")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === "full"
                ? "bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 shadow-md"
                : "text-white/70 hover:text-white"
            }`}
          >
            <FileText size={13} />
            <span>Full Portfolio</span>
          </button>
        </div>
      )}

      {/* VIEW MODE 1: 3D Interactive Motorcycle Journey */}
      {viewMode === "3d" &&
        (!webglSupported ? (
          <NoWebGL onSwitchToFull={() => switchViewMode("full")} />
        ) : (
          <div className="relative w-screen h-screen overflow-hidden bg-[#07090e]">
            <AnimatePresence mode="wait">
              {isLoading && (
                <LoadingScreen key="loading" onComplete={handlePreloaderComplete} />
              )}
            </AnimatePresence>

            {!isLoading && (
              <>
                <Suspense fallback={<div className="fixed inset-0 bg-[#070b18]" />}>
                  <Scene />
                </Suspense>
                <OpeningHeroOverlay
                  phase={phase}
                  onStartJourney={handleStartJourney}
                  onOpenEditorialPortfolio={() => switchViewMode("full")}
                />
                <JourneyHUD />
                <WorldOverlay />
                <JourneyMenu />
                <DiscoveryJournalModal />
                <SunoMusicPlayer />
              </>
            )}
          </div>
        ))}

      {/* VIEW MODE 2: Existing Full Portfolio */}
      {viewMode === "full" && (
        <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
          <Header />
          {isOnePage ? (
            <>
              <Hero />
              <Skills />
              <Experience />
              <Education />
              <Contact />
            </>
          ) : (
            <Routes>
              <Route path="/" element={<Hero />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/education" element={<Education />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/projects" element={<Projects />} />
            </Routes>
          )}
        </Suspense>
      )}
    </>
  );
}
