"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useSpring, useTransform, motion, MotionValue } from "framer-motion";

const FRAME_COUNT = 120;

export default function KurkureExplosion() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedFrames, setLoadedFrames] = useState(0);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  // Preload images
  useEffect(() => {
    let loaded = 0;
    const loadedImages: HTMLImageElement[] = [];
    
    for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = `/sequence/frame_${i}.webp`;
        img.onload = () => {
            loaded++;
            setLoadedFrames(loaded);
        };
        // Simple fallback if image loading fails
        img.onerror = () => {
            loaded++;
            setLoadedFrames(loaded);
        };
        loadedImages.push(img);
    }
    setImages(loadedImages);
  }, []);

  // Update canvas
  useEffect(() => {
    if (loadedFrames < FRAME_COUNT || images.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const progress = smoothProgress.get();
      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.floor(progress * FRAME_COUNT)
      );
      const img = images[frameIndex];

      if (img && img.complete && img.naturalHeight !== 0) {
        const { width, height } = canvas;
        ctx.fillStyle = "#050505";
        ctx.fillRect(0, 0, width, height);

        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;

        let drawWidth, drawHeight, offsetX, offsetY;

        // Contain fit logic
        if (imgRatio > canvasRatio) {
            drawWidth = width;
            drawHeight = width / imgRatio;
            offsetX = 0;
            offsetY = (height - drawHeight) / 2;
        } else {
            drawHeight = height;
            drawWidth = height * imgRatio;
            offsetX = (width - drawWidth) / 2;
            offsetY = 0;
        }
        
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      } else {
         // Frame not fully loaded or broken, just clear with bgColor
         ctx.fillStyle = "#050505";
         ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    
    window.addEventListener("resize", handleResize);
    handleResize();

    render();

    return () => {
        window.removeEventListener("resize", handleResize);
        cancelAnimationFrame(animationFrameId);
    };
  }, [loadedFrames, images, smoothProgress]);

  const scrollInstructionOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  return (
    <div ref={containerRef} className="relative w-full h-[400vh] bg-[#050505]">
      {loadedFrames < FRAME_COUNT && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] text-white">
            <div className="w-16 h-16 border-4 border-[#ff4500] border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-xl font-bold tracking-widest">{Math.floor((loadedFrames / FRAME_COUNT) * 100)}%</p>
        </div>
      )}
        <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#050505]">
            <canvas ref={canvasRef} className="w-full h-full object-cover mix-blend-screen block" />
            
            <motion.div style={{ opacity: scrollInstructionOpacity }} className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center text-white/60 pointer-events-none">
                <span className="text-sm uppercase tracking-widest font-semibold mb-2">Scroll to Explore</span>
                <div className="w-px h-12 bg-gradient-to-b from-[#ff4500] to-transparent" />
            </motion.div>

            <Beat 
              progress={smoothProgress} 
              bounds={[0, 0.2]} 
              title="TEDHA HAI." 
              subtitle="But that’s where the magic begins." 
            />
            <Beat 
              progress={smoothProgress} 
              bounds={[0.25, 0.45]} 
              title="PRESSURE BUILDS." 
              subtitle="Packed with bold masala energy." 
            />
            <Beat 
              progress={smoothProgress} 
              bounds={[0.5, 0.7]} 
              title="BURST OF FLAVOR." 
              subtitle="Every bite, amplified." 
            />
            <Beat 
              progress={smoothProgress} 
              bounds={[0.75, 0.95]} 
              title="UNLEASH THE CRUNCH." 
              subtitle="Dive into the chaos." 
              cta="👉 Explore Flavors"
            />
        </div>
    </div>
  );
}

function Beat({ progress, bounds, title, subtitle, cta }: { progress: MotionValue<number>, bounds: [number, number], title: string, subtitle: string, cta?: string }) {
    const [start, end] = bounds;
    // Map: [start, start+0.05, end-0.05, end] -> [0,1,1,0]
    const fadeInEnd = start + 0.05;
    const fadeOutStart = end - 0.05;
    
    const clampedFadeIn = Math.min(fadeInEnd, end);
    const clampedFadeOut = Math.max(start, fadeOutStart);

    const opacity = useTransform(
        progress,
        [start, clampedFadeIn, clampedFadeOut, end],
        [0, 1, 1, 0]
    );

    const yOffsets = useTransform(
        progress,
        [start, clampedFadeIn, clampedFadeOut, end],
        [20, 0, 0, -20]
    );

    return (
        <motion.div 
            style={{ opacity, y: yOffsets }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none z-10"
        >
            <h2 className="text-5xl md:text-8xl font-black text-white/90 mb-4 tracking-tighter text-shadow-premium uppercase drop-shadow-2xl">{title}</h2>
            <p className="text-lg md:text-2xl text-white/60 font-medium max-w-xl px-4 drop-shadow-md">{subtitle}</p>
            {cta && (
                <button className="mt-10 px-10 py-4 bg-gradient-to-r from-[#ff4500] to-[#e63e00] hover:from-[#ff5511] hover:to-[#ff4500] text-white font-bold rounded-full pointer-events-auto transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,69,0,0.6)] uppercase tracking-widest outline-none focus:ring-4 focus:ring-[#ff4500]/50">
                    {cta}
                </button>
            )}
        </motion.div>
    );
}
