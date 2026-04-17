'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useScroll } from 'framer-motion';

const TOTAL_FRAMES = 40;
const FRAME_PREFIX = '/frames/ezgif-frame-';

interface FrameImage {
  src: string;
  image: HTMLImageElement;
}

export const ScrollCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [frames, setFrames] = useState<FrameImage[]>([]);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Preload all images
  useEffect(() => {
    const preloadFrames = async () => {
      const loadedFrames: FrameImage[] = [];

      for (let i = 1; i <= TOTAL_FRAMES; i++) {
        const frameNum = String(i).padStart(3, '0');
        const src = `${FRAME_PREFIX}${frameNum}.jpg`;

        const img = new Image();
        img.src = src;

        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        }).catch(() => {
          console.warn(`Failed to load frame: ${src}`);
        });

        loadedFrames.push({ src, image: img });
      }

      setFrames(loadedFrames);
      setIsLoaded(true);
    };

    preloadFrames();
  }, []);

  // Canvas rendering on scroll
  useEffect(() => {
    if (!isLoaded || frames.length === 0 || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const updateCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    updateCanvasSize();

    const handleResize = () => {
      updateCanvasSize();
    };
    window.addEventListener('resize', handleResize);

    // Subscribe to scroll progress
    const unsubscribe = scrollYProgress.on('change', (progress: number) => {
      const frameIndex = Math.floor(progress * (TOTAL_FRAMES - 1));
      const clampedIndex = Math.min(frameIndex, TOTAL_FRAMES - 1);
      const frame = frames[clampedIndex];

      if (frame && frame.image.complete) {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate dimensions to fit image in canvas while maintaining aspect ratio
        const imgRatio = frame.image.width / frame.image.height;
        const canvasRatio = canvas.width / canvas.height;

        let drawWidth: number, drawHeight: number, x: number, y: number;

        if (imgRatio > canvasRatio) {
          // Image is wider
          drawWidth = canvas.width;
          drawHeight = canvas.width / imgRatio;
        } else {
          // Image is taller
          drawHeight = canvas.height;
          drawWidth = canvas.height * imgRatio;
        }

        x = (canvas.width - drawWidth) / 2;
        y = (canvas.height - drawHeight) / 2;

        ctx.drawImage(frame.image, x, y, drawWidth, drawHeight);
      }
    });

    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
    };
  }, [isLoaded, frames, scrollYProgress]);

  return (
    <div ref={containerRef} className="relative h-[400vh] bg-black">
      {/* Sticky Canvas Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
            <div className="text-center">
              <div className="inline-block">
                <div className="w-12 h-12 border-3 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
              </div>
              <p className="text-white/60 font-light">Loading experience...</p>
            </div>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
        />

        {/* Text Overlays */}
        <TextOverlays scrollProgress={scrollYProgress} />
      </div>
    </div>
  );
};

interface TextOverlaysProps {
  scrollProgress: any;
}

const TextOverlays: React.FC<TextOverlaysProps> = ({ scrollProgress }) => {
  const [opacity1, setOpacity1] = useState(0);
  const [opacity2, setOpacity2] = useState(0);
  const [opacity3, setOpacity3] = useState(0);
  const [opacity4, setOpacity4] = useState(0);

  useEffect(() => {
    const unsubscribe = scrollProgress.on('change', (progress: number) => {
      // Hero (0% - 20%)
      setOpacity1(Math.max(0, Math.min(1, 1 - progress * 5)));

      // Feature 1 (20% - 45%)
      setOpacity2(
        Math.max(
          0,
          Math.min(1, (progress - 0.2) * 4, 1 - Math.max(0, (progress - 0.45) * 4))
        )
      );

      // Feature 2 (45% - 75%)
      setOpacity3(
        Math.max(
          0,
          Math.min(1, (progress - 0.45) * 2.86, 1 - Math.max(0, (progress - 0.75) * 4))
        )
      );

      // CTA (75% - 100%)
      setOpacity4(Math.max(0, Math.min(1, (progress - 0.75) * 4)));
    });

    return () => unsubscribe();
  }, [scrollProgress]);

  return (
    <>
      {/* Hero Headline */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ opacity: opacity1 }}
      >
        <div className="text-center space-y-6">
          <h1 className="text-6xl md:text-8xl font-light tracking-tight text-white/90">
            Gati Mitra
          </h1>
          <p className="text-xl md:text-2xl text-white/60 font-light">
            Engineering Mobility
          </p>
        </div>
      </div>

      {/* Feature 1 - Left */}
      <div
        className="absolute inset-0 flex items-center justify-start pointer-events-none pl-8 md:pl-24"
        style={{ opacity: opacity2 }}
      >
        <div className="max-w-xl">
          <h2 className="text-4xl md:text-6xl font-light tracking-tight text-white/90 mb-6">
            Precision Design
          </h2>
          <p className="text-lg md:text-xl text-white/60 font-light leading-relaxed">
            Every component meticulously engineered for superior comfort and performance.
          </p>
        </div>
      </div>

      {/* Feature 2 - Right */}
      <div
        className="absolute inset-0 flex items-center justify-end pointer-events-none pr-8 md:pr-24"
        style={{ opacity: opacity3 }}
      >
        <div className="max-w-xl text-right">
          <h2 className="text-4xl md:text-6xl font-light tracking-tight text-white/90 mb-6">
            Adaptive Excellence
          </h2>
          <p className="text-lg md:text-xl text-white/60 font-light leading-relaxed">
            Seamlessly adapts to your lifestyle with intelligent, responsive engineering.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-auto flex-col space-y-8"
        style={{ opacity: opacity4 }}
      >
        <div className="text-center">
          <h3 className="text-5xl md:text-7xl font-light tracking-tight text-white/90 mb-12">
            The Future of Mobility
          </h3>
          <button className="px-10 py-4 border border-white/40 text-white/90 hover:bg-white/10 transition-all duration-300 rounded-full font-light backdrop-blur-sm hover:border-white/60">
            Explore Now
          </button>
        </div>
      </div>
    </>
  );
};
