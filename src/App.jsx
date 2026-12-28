import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Compass, FileText } from "lucide-react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./assets/css/index.css";

import FluidCursor from "./components/FluidCursor";
import LoadingScreen from "./components/LoadingScreen";
import Scene from "./components/Scene";
import NoWebGL from "./components/NoWebGL";
import OpeningHeroOverlay from "./components/ui3d/OpeningHeroOverlay";
import JourneyHUD from "./components/ui3d/JourneyHUD";
import WorldOverlay from "./components/ui3d/WorldOverlay";
import JourneyMenu from "./components/ui3d/JourneyMenu";
import DiscoveryJournalModal from "./components/ui3d/DiscoveryJournalModal";
import SunoMusicPlayer from "./components/ui3d/SunoMusicPlayer";
import { journeyStore } from "./components/game/journeyStore";
import { audioEngine } from "./utils/audio";

import Experience from "./pages/Experience/Experience";
import Contact from "./pages/Contact/Contact";
import Projects from "./pages/Projects/Projects";
import Header from "./pages/Header/Header";
import Hero from "./pages/Hero/Hero";
import Skills from "./pages/Skills/Skills";
import Education from "./pages/Education/Education";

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
  const [jState, setJState] = useState(() => journeyStore.getState());

  useEffect(() => {
    if (viewMode === "3d") {
      audioEngine.setupAutoUnlock();
    } else {
      audioEngine.disable();
    }
  }, [viewMode]);

  useEffect(() => {
    return journeyStore.subscribe(setJState);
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
      <FluidCursor />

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
                <Scene />
                <OpeningHeroOverlay
                  phase={jState.phase}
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
        <>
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
        </>
      )}
    </>
  );
}
