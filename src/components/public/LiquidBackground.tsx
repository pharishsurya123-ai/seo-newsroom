"use client";

import React, { useEffect, useRef, useState } from "react";
import { Droplet, Sparkles, Waves, EyeOff } from "lucide-react";

type LiquidMode = "crimson" | "water" | "mercury" | "off";

export function LiquidBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<LiquidMode>("crimson");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode === "off") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    // Simulation grid dimensions (scaled down for 60fps wave propagation)
    const scale = 4;
    let width = (canvas.width = Math.max(10, Math.floor(window.innerWidth / scale)));
    let height = (canvas.height = Math.max(10, Math.floor(window.innerHeight / scale)));

    let size = width * height;
    let buffer1 = new Float32Array(size);
    let buffer2 = new Float32Array(size);

    // Damping tuned to 0.965 for fluid, visible ripples that travel smoothly
    const damping = 0.965;
    let mouseX = Math.floor(width / 2);
    let mouseY = Math.floor(height / 2);
    let prevMouseX = mouseX;
    let prevMouseY = mouseY;

    // Disturbance dropper creates physical liquid waves
    const addDrop = (x: number, y: number, radius: number, strength: number) => {
      x = Math.max(radius, Math.min(width - radius - 1, x));
      y = Math.max(radius, Math.min(height - radius - 1, y));

      for (let j = -radius; j <= radius; j++) {
        for (let i = -radius; i <= radius; i++) {
          if (i * i + j * j <= radius * radius) {
            const index = (y + j) * width + (x + i);
            if (index >= 0 && index < size) {
              buffer1[index] += strength;
            }
          }
        }
      }
    };

    // Resize handler
    const handleResize = () => {
      width = canvas.width = Math.max(10, Math.floor(window.innerWidth / scale));
      height = canvas.height = Math.max(10, Math.floor(window.innerHeight / scale));
      size = width * height;
      buffer1 = new Float32Array(size);
      buffer2 = new Float32Array(size);
    };

    window.addEventListener("resize", handleResize);

    // Mouse move adds rich, fluid liquid wave disturbance strictly on cursor movement
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = Math.floor(e.clientX / scale);
      mouseY = Math.floor(e.clientY / scale);

      const dx = mouseX - prevMouseX;
      const dy = mouseY - prevMouseY;
      const speed = Math.sqrt(dx * dx + dy * dy);

      if (speed > 0.5) {
        addDrop(mouseX, mouseY, Math.min(3, Math.floor(speed * 0.2) + 1), Math.min(130, speed * 12 + 30));
      }

      prevMouseX = mouseX;
      prevMouseY = mouseY;
    };

    // Click adds a visible splash ripple
    const handleMouseDown = (e: MouseEvent) => {
      const cx = Math.floor(e.clientX / scale);
      const cy = Math.floor(e.clientY / scale);
      addDrop(cx, cy, 5, 250);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);

    // Image buffer for rendering
    let imgData = ctx.createImageData(width, height);
    let data = imgData.data;

    // Main 2D Wave Propagation & Specular Shading Loop
    const loop = () => {
      let hasActiveWaves = false;

      // 1. Physical 2D Wave Equation Step
      for (let y = 1; y < height - 1; y++) {
        const row = y * width;
        for (let x = 1; x < width - 1; x++) {
          const idx = row + x;
          const val =
            (buffer1[idx - 1] +
              buffer1[idx + 1] +
              buffer1[idx - width] +
              buffer1[idx + width]) *
              0.5 -
            buffer2[idx];

          const damped = val * damping;
          buffer2[idx] = Math.abs(damped) < 0.04 ? 0 : damped;
          if (buffer2[idx] !== 0) hasActiveWaves = true;
        }
      }

      // Swap wave buffers
      const temp = buffer1;
      buffer1 = buffer2;
      buffer2 = temp;

      // 2. Render Specular Liquid Refraction only when waves are active
      let ptr = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          const val = buffer1[idx];

          if (val !== 0) {
            // Calculate surface gradient/normals
            const nx = x > 0 && x < width - 1 ? buffer1[idx + 1] - buffer1[idx - 1] : 0;
            const ny = y > 0 && y < height - 1 ? buffer1[idx + width] - buffer1[idx - width] : 0;

            // Specular light intensity from top-left light source
            const light = Math.max(0, -nx * 0.7 - ny * 0.7);
            const intensity = Math.min(255, Math.abs(val) * 1.6 + light * 2.2);

            if (intensity > 2) {
              if (mode === "crimson") {
                // Fluid Liquid Crimson
                data[ptr] = Math.min(255, 215 + light * 1.1);
                data[ptr + 1] = Math.min(255, 20 + light * 0.8);
                data[ptr + 2] = Math.min(255, 50 + light * 0.9);
                data[ptr + 3] = Math.min(160, intensity * 0.55);
              } else if (mode === "water") {
                // Crystal Ocean Water
                data[ptr] = Math.min(255, 18 + light * 1.2);
                data[ptr + 1] = Math.min(255, 170 + light * 1.1);
                data[ptr + 2] = Math.min(255, 245 + light * 1.0);
                data[ptr + 3] = Math.min(160, intensity * 0.52);
              } else if (mode === "mercury") {
                // Liquid Chrome
                const chrome = Math.min(255, 210 + light * 1.3);
                data[ptr] = chrome;
                data[ptr + 1] = chrome;
                data[ptr + 2] = chrome;
                data[ptr + 3] = Math.min(180, intensity * 0.62);
              }
            } else {
              data[ptr + 3] = 0;
            }
          } else {
            data[ptr + 3] = 0; // Transparent
          }

          ptr += 4;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, [mode]);

  if (mode === "off") {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setMode("crimson")}
          className="p-2.5 rounded-full bg-card/90 border border-border shadow-lg text-muted-foreground hover:text-accent hover:border-accent transition-all"
          title="Turn on Liquid Background Animation"
        >
          <Waves className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* 1. Real 2D Physical Liquid Wave Simulation Canvas */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          style={{
            filter: "contrast(120%) saturate(135%)",
            opacity: 0.7,
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* 2. Floating Liquid Style Switcher */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 p-1.5 rounded-full bg-card/85 backdrop-blur-md border border-border/80 shadow-xl transition-all">
        <button
          onClick={() => setMode("crimson")}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
            mode === "crimson"
              ? "bg-accent text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Crimson Liquid Wine"
        >
          <Droplet className="w-3 h-3" /> Crimson
        </button>
        <button
          onClick={() => setMode("water")}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
            mode === "water"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Crystal Water Ripple"
        >
          <Waves className="w-3 h-3" /> Water
        </button>
        <button
          onClick={() => setMode("mercury")}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
            mode === "mercury"
              ? "bg-slate-300 text-slate-900 shadow-sm font-black"
              : "text-muted-foreground hover:text-foreground"
          }`}
          title="Liquid Chrome / Mercury"
        >
          <Sparkles className="w-3 h-3" /> Mercury
        </button>
        <button
          onClick={() => setMode("off")}
          className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title="Disable Liquid Effect"
        >
          <EyeOff className="w-3 h-3" />
        </button>
      </div>
    </>
  );
}
