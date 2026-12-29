import { useEffect, useRef } from "react";
import WebGLFluidEnhanced from "webgl-fluid-enhanced";

const FLUID_CONFIG = {
  colorPalette: ["#34d399", "#06b6d4", "#60a5fa", "#6366f1"],
  brightness: 0.85,
  colorful: true,
  colorUpdateSpeed: 4,
  transparent: true,
  simResolution: 64,
  dyeResolution: 256,
  densityDissipation: 3.0,
  velocityDissipation: 2.2,
  pressure: 0.8,
  pressureIterations: 5,
  curl: 12,
  splatRadius: 0.12,
  splatForce: 2200,
  shading: false,
  bloom: false,
};

/**
 * Lightweight WebGL fluid cursor trail overlay that relays throttled window
 * pointer events to the canvas while keeping pointer-events non-blocking.
 */
export default function FluidCursor() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (window.matchMedia("(pointer: coarse)").matches &&
          !window.matchMedia("(pointer: fine)").matches))
    ) {
      return undefined;
    }

    container.replaceChildren();

    const fluidSim = new WebGLFluidEnhanced(container);
    fluidSim.setConfig(FLUID_CONFIG);
    fluidSim.start();

    const canvas = container.querySelector("canvas");
    if (!canvas) {
      return () => {
        fluidSim.stop();
        container.replaceChildren();
      };
    }

    let rafPending = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const dispatchSynthetic = (targetType, clientX, clientY) => {
      canvas.dispatchEvent(
        new MouseEvent(targetType, {
          clientX,
          clientY,
          bubbles: false,
          cancelable: true,
          view: window,
        })
      );
    };

    // Coalesce high-frequency pointer moves to once per animation frame
    const handleMouseMove = (event) => {
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        dispatchSynthetic("mousemove", lastClientX, lastClientY);
      });
    };

    const handleMouseDown = (event) => {
      dispatchSynthetic("mousedown", event.clientX, event.clientY);
    };

    const handleMouseUp = (event) => {
      dispatchSynthetic("mouseup", event.clientX, event.clientY);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        fluidSim.stop();
      } else {
        fluidSim.start();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      fluidSim.stop();
      container.replaceChildren();
    };
  }, []);

  return <div id="fluid-container" ref={containerRef} aria-hidden="true" />;
}
