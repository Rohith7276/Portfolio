import { useEffect, useRef } from "react";
import WebGLFluidEnhanced from "webgl-fluid-enhanced";

const FLUID_CONFIG = {
  colorPalette: ["#34d399", "#06b6d4", "#60a5fa", "#6366f1"],
  brightness: 0.9,
  colorful: true,
  colorUpdateSpeed: 4,
  transparent: true,
  simResolution: 64,
  dyeResolution: 256,
  densityDissipation: 2.5,
  velocityDissipation: 2,
  pressure: 0.8,
  pressureIterations: 6,
  curl: 15,
  splatRadius: 0.12,
  splatForce: 2500,
  shading: true,
  bloom: true,
  bloomIntensity: 0.2,
  bloomThreshold: 0.2,
  sunrays: false,
};

/**
 * Full-viewport WebGL fluid cursor trail overlay that relays window pointer
 * events to the underlying canvas while keeping pointer-events non-blocking.
 */
export default function FluidCursor() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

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

    const relayPointerEvent = (targetType) => (event) => {
      const point = event.touches?.[0] ?? event;
      if (typeof point.clientX !== "number" || typeof point.clientY !== "number") {
        return;
      }

      const syntheticEvent = new MouseEvent(targetType, {
        clientX: point.clientX,
        clientY: point.clientY,
        bubbles: false,
        cancelable: true,
        view: window,
      });
      canvas.dispatchEvent(syntheticEvent);
    };

    const handleMouseMove = relayPointerEvent("mousemove");
    const handleMouseDown = relayPointerEvent("mousedown");
    const handleMouseUp = relayPointerEvent("mouseup");
    const handleTouchMove = relayPointerEvent("mousemove");
    const handleTouchStart = relayPointerEvent("mousedown");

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
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      fluidSim.stop();
      container.replaceChildren();
    };
  }, []);

  return <div id="fluid-container" ref={containerRef} aria-hidden="true" />;
}
