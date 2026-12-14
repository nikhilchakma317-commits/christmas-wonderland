import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { STITCH_IMAGES } from '../data/assets';

interface PhotoBoothProps {
  onBack: () => void;
}

type FrameId = 'none' | 'santa' | 'snowy' | 'tree' | 'festive' | 'newyear';
type FilterId = 'none' | 'warm' | 'frosty' | 'vintage' | 'bw';
type StickerType =
  | 'hat'
  | 'antlers'
  | 'glasses'
  | 'beard'
  | 'snowflake'
  | 'ornament'
  | 'lights'
  | 'hohoho';

interface PlacedSticker {
  type: StickerType;
  x: number;
  y: number;
  scale: number;
}

const FRAMES: { id: FrameId; label: string }[] = [
  { id: 'none', label: 'No Frame' },
  { id: 'santa', label: 'Santa Claus' },
  { id: 'snowy', label: 'Snowy Night' },
  { id: 'tree', label: 'Pine & Gold' },
  { id: 'festive', label: 'Red & Green' },
  { id: 'newyear', label: 'New Year Gala' },
];

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'none', label: 'Original' },
  { id: 'warm', label: 'Warm Hearth' },
  { id: 'frosty', label: 'Frosty' },
  { id: 'vintage', label: 'Storybook' },
  { id: 'bw', label: 'Classic B&W' },
];

const STICKERS: { id: StickerType; label: string }[] = [
  { id: 'hat', label: 'Santa Hat' },
  { id: 'antlers', label: 'Antlers' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'beard', label: 'Beard' },
  { id: 'snowflake', label: 'Snowflake' },
  { id: 'ornament', label: 'Ornament' },
  { id: 'lights', label: 'Lights' },
  { id: 'hohoho', label: 'Ho Ho Ho!' },
];

function drawSticker(c: CanvasRenderingContext2D, type: StickerType, s: number): void {
  switch (type) {
    case 'hat':
      c.fillStyle = '#C41E3A';
      c.beginPath();
      c.moveTo(-36 * s, 18 * s);
      c.lineTo(0, -34 * s);
      c.lineTo(36 * s, 18 * s);
      c.closePath();
      c.fill();
      c.fillStyle = '#F8FAFC';
      c.fillRect(-40 * s, 14 * s, 80 * s, 14 * s);
      c.beginPath();
      c.arc(0, -36 * s, 9 * s, 0, Math.PI * 2);
      c.fill();
      break;
    case 'antlers':
      c.strokeStyle = '#D4AF37';
      c.lineWidth = 6 * s;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-18 * s, 20 * s);
      c.lineTo(-32 * s, -24 * s);
      c.moveTo(-25 * s, -2 * s);
      c.lineTo(-42 * s, -8 * s);
      c.moveTo(18 * s, 20 * s);
      c.lineTo(32 * s, -24 * s);
      c.moveTo(25 * s, -2 * s);
      c.lineTo(42 * s, -8 * s);
      c.stroke();
      break;
    case 'glasses':
      c.strokeStyle = '#D4AF37';
      c.lineWidth = 4 * s;
      c.fillStyle = 'rgba(196, 30, 58, 0.35)';
      c.beginPath();
      c.arc(-22 * s, 0, 16 * s, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(22 * s, 0, 16 * s, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      c.moveTo(-6 * s, 0);
      c.lineTo(6 * s, 0);
      c.stroke();
      break;
    case 'beard':
      c.fillStyle = '#F8FAFC';
      c.beginPath();
      c.arc(0, 0, 34 * s, 0, Math.PI);
      c.fill();
      break;
    case 'snowflake':
      c.strokeStyle = '#F8FAFC';
      c.lineWidth = 3 * s;
      for (let a = 0; a < 3; a++) {
        c.save();
        c.rotate((a * Math.PI) / 3);
        c.beginPath();
        c.moveTo(-24 * s, 0);
        c.lineTo(24 * s, 0);
        c.stroke();
        c.restore();
      }
      break;
    case 'ornament':
      c.fillStyle = '#C41E3A';
      c.beginPath();
      c.arc(0, 6 * s, 22 * s, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#D4AF37';
      c.fillRect(-7 * s, -20 * s, 14 * s, 8 * s);
      break;
    case 'lights':
      ['#C41E3A', '#D4AF37', '#165B33', '#F8FAFC'].forEach((col, i) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc((-36 + i * 24) * s, 0, 8 * s, 0, Math.PI * 2);
        c.fill();
      });
      break;
    case 'hohoho':
      c.fillStyle = '#C41E3A';
      c.fillRect(-58 * s, -20 * s, 116 * s, 40 * s);
      c.strokeStyle = '#D4AF37';
      c.lineWidth = 2 * s;
      c.strokeRect(-58 * s, -20 * s, 116 * s, 40 * s);
      c.fillStyle = '#F8FAFC';
      c.font = `bold ${Math.round(18 * s)}px Lato, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('HO HO HO!', 0, 0);
      break;
  }
}

function drawProceduralBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0A122A');
  grad.addColorStop(0.65, '#171E37');
  grad.addColorStop(1, '#0F3622');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle stars & bokeh lights
  for (let i = 0; i < 36; i++) {
    const x = ((i * 197) % (w - 40)) + 20;
    const y = ((i * 113) % (h - 160)) + 20;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(212, 175, 55, 0.5)' : 'rgba(248, 250, 252, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, (i % 3) + 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized pine silhouette
  ctx.fillStyle = '#165B33';
  ctx.beginPath();
  ctx.moveTo(w / 2, 130);
  ctx.lineTo(w / 2 + 120, 440);
  ctx.lineTo(w / 2 - 120, 440);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.arc(w / 2, 120, 12, 0, Math.PI * 2);
  ctx.fill();
}

export const PhotoBooth: React.FC<PhotoBoothProps> = ({ onBack }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const defaultSceneRef = useRef<HTMLImageElement | null>(null);
  const capturedImageRef = useRef<HTMLImageElement | null>(null);
  const stripShotsRef = useRef<HTMLImageElement[]>([]);
  const draggingRef = useRef(false);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasMedia, setHasMedia] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [statusMsg, setStatusMsg] = useState(
    'Click "Enable Camera" above to start a live preview, or upload an existing photo from your device.'
  );
  const [feedback, setFeedback] = useState('');
  const [countdownNum, setCountdownNum] = useState<number | null>(null);
  const [isStripMode, setIsStripMode] = useState(false);
  const [stripUrls, setStripUrls] = useState<string[]>([]);
  const [activeFrame, setActiveFrame] = useState<FrameId>('none');
  const [activeFilter, setActiveFilter] = useState<FilterId>('none');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [zoom, setZoom] = useState(1);
  const [customCaption, setCustomCaption] = useState('');
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerIdx, setSelectedStickerIdx] = useState<number>(-1);
  const [stickerScale, setStickerScale] = useState(1);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050D25';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    let f = `brightness(${brightness}%) contrast(${contrast}%)`;
    if (activeFilter === 'warm') f += ' sepia(28%) saturate(130%)';
    if (activeFilter === 'frosty') f += ' hue-rotate(15deg) saturate(85%)';
    if (activeFilter === 'vintage') f += ' sepia(55%) contrast(92%)';
    if (activeFilter === 'bw') f += ' grayscale(100%)';
    ctx.filter = f;

    if (isStripMode && stripShotsRef.current.length > 0) {
      const pad = 28;
      const cellW = (w - pad * 3) / 2;
      const cellH = (h - pad * 3) / 2;
      stripShotsRef.current.forEach((img, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        ctx.drawImage(img, pad + col * (cellW + pad), pad + row * (cellH + pad), cellW, cellH);
      });
    } else {
      const liveSrc =
        streamRef.current && video && video.readyState >= 2
          ? video
          : capturedImageRef.current ||
            (defaultSceneRef.current && defaultSceneRef.current.complete
              ? defaultSceneRef.current
              : null);
      if (liveSrc) {
        const sw = w * zoom;
        const sh = h * zoom;
        ctx.drawImage(liveSrc, (w - sw) / 2, (h - sh) / 2, sw, sh);
      } else {
        drawProceduralBackdrop(ctx, w, h);
      }
    }
    ctx.restore();

    // Frame overlay
    if (activeFrame !== 'none') {
      ctx.save();
      if (activeFrame === 'santa') {
        ctx.strokeStyle = '#C41E3A';
        ctx.lineWidth = 28;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 6;
        ctx.strokeRect(28, 28, w - 56, h - 56);
      } else if (activeFrame === 'snowy') {
        ctx.strokeStyle = '#DBE1FF';
        ctx.lineWidth = 24;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 3;
        ctx.strokeRect(26, 26, w - 52, h - 52);
      } else if (activeFrame === 'tree') {
        ctx.strokeStyle = '#165B33';
        ctx.lineWidth = 26;
        ctx.strokeRect(13, 13, w - 26, h - 26);
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 4;
        ctx.strokeRect(28, 28, w - 56, h - 56);
      } else if (activeFrame === 'festive') {
        ctx.strokeStyle = '#C41E3A';
        ctx.lineWidth = 24;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        ctx.strokeStyle = '#165B33';
        ctx.lineWidth = 10;
        ctx.strokeRect(24, 24, w - 48, h - 48);
      } else if (activeFrame === 'newyear') {
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 22;
        ctx.strokeRect(11, 11, w - 22, h - 22);
      }
      ctx.restore();
    }

    // Draw Stickers
    stickers.forEach((st) => {
      ctx.save();
      ctx.translate(st.x, st.y);
      drawSticker(ctx, st.type, st.scale);
      ctx.restore();
    });

    // Personalized Text
    if (customCaption.trim()) {
      ctx.save();
      ctx.fillStyle = 'rgba(5, 13, 37, 0.72)';
      ctx.fillRect(40, h - 78, w - 80, 46);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 24px "Cormorant Infant", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(customCaption.trim(), w / 2, h - 55);
      ctx.restore();
    }
  }, [activeFilter, activeFrame, brightness, contrast, customCaption, isStripMode, stickers, zoom]);

  // Load default scene image once
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      defaultSceneRef.current = img;
      renderCanvas();
    };
    img.onerror = () => {
      // Try without CORS for display; canvas snapshot falls back cleanly to procedural backdrop if tainted
      const fallback = new Image();
      fallback.onload = () => {
        defaultSceneRef.current = fallback;
        renderCanvas();
      };
      fallback.src = STITCH_IMAGES.photoBooth;
    };
    img.src = STITCH_IMAGES.photoBooth;
  }, [renderCanvas]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Live camera render loop
  useEffect(() => {
    let rafId = 0;
    const loop = () => {
      const video = videoRef.current;
      if (streamRef.current && video && video.readyState >= 2 && !isStripMode) {
        renderCanvas();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [isStripMode, renderCanvas]);

  // Clean up camera tracks on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const startCamera = async (mode: 'user' | 'environment' = facingMode) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasMedia(false);
      setCameraActive(false);
      setStatusMsg(
        'Camera access is not supported in this browser. Please upload a photo instead!'
      );
      return;
    }
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      capturedImageRef.current = null;
      setCameraActive(true);
      setHasMedia(true);
      setFeedback('Live camera active. Choose a frame or press Take Photo!');
    } catch {
      setHasMedia(false);
      setCameraActive(false);
      setStatusMsg(
        'Camera permission was declined or no camera was found. You can still upload any photo to decorate!'
      );
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result;
      if (typeof src !== 'string') return;
      const img = new Image();
      img.onload = () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        setCameraActive(false);
        capturedImageRef.current = img;
        setHasMedia(true);
        renderCanvas();
        setFeedback('Photo loaded! Add frames, stickers, and filters on the right.');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const takeSnapshot = () => {
    const temp = document.createElement('canvas');
    temp.width = 800;
    temp.height = 600;
    const tctx = temp.getContext('2d');
    if (!tctx) return;

    const video = videoRef.current;
    if (streamRef.current && video && video.readyState >= 2) {
      tctx.drawImage(video, 0, 0, 800, 600);
    } else if (capturedImageRef.current) {
      tctx.drawImage(capturedImageRef.current, 0, 0, 800, 600);
    } else if (defaultSceneRef.current && defaultSceneRef.current.complete) {
      tctx.drawImage(defaultSceneRef.current, 0, 0, 800, 600);
    } else {
      drawProceduralBackdrop(tctx, 800, 600);
    }

    let dataUrl = '';
    try {
      dataUrl = temp.toDataURL('image/png');
    } catch {
      // Cross-origin image tainted canvas fallback: render clean procedural backdrop
      drawProceduralBackdrop(tctx, 800, 600);
      dataUrl = temp.toDataURL('image/png');
    }

    const snapImg = new Image();
    snapImg.onload = () => {
      setHasMedia(true);
      if (isStripMode) {
        if (stripShotsRef.current.length < 4) {
          stripShotsRef.current = [...stripShotsRef.current, snapImg];
          setStripUrls((prev) => [...prev, dataUrl]);
        }
        setFeedback(`Captured shot ${stripShotsRef.current.length} of 4!`);
      } else {
        capturedImageRef.current = snapImg;
        setFeedback('Portrait captured! Customize frames, filters, or stickers.');
      }
      renderCanvas();
    };
    snapImg.src = dataUrl;
  };

  const handleCaptureClick = () => {
    if (countdownNum !== null) return;
    let count = 3;
    setCountdownNum(count);
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdownNum(count);
      } else {
        clearInterval(timer);
        setCountdownNum(null);
        takeSnapshot();
      }
    }, 700);
  };

  const handleRetake = () => {
    capturedImageRef.current = null;
    stripShotsRef.current = [];
    setStripUrls([]);
    if (!cameraActive) setHasMedia(false);
    renderCanvas();
  };

  const handleAddSticker = (type: StickerType) => {
    setStickers((prev) => {
      const next = [...prev, { type, x: 400, y: 280, scale: stickerScale }];
      setSelectedStickerIdx(next.length - 1);
      return next;
    });
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 400, y: 300 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = getCanvasPoint(e);
    for (let i = stickers.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - stickers[i].x, p.y - stickers[i].y) < 55 * stickers[i].scale) {
        setSelectedStickerIdx(i);
        setStickerScale(stickers[i].scale);
        draggingRef.current = true;
        return;
      }
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current || selectedStickerIdx < 0) return;
    const p = getCanvasPoint(e);
    setStickers((prev) =>
      prev.map((st, idx) => (idx === selectedStickerIdx ? { ...st, x: p.x, y: p.y } : st))
    );
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = isStripMode ? 'christmas-photo-strip.png' : 'christmas-portrait.png';
      a.click();
      setFeedback('Saved your festive portrait as a PNG!');
    } catch {
      setFeedback('Upload a photo or enable camera first to export your portrait!');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Christmas Wonderland Photo Booth',
          text: 'Look at my festive portrait from Christmas Wonderland!',
        });
        setFeedback('Shared your holiday portrait!');
      } catch {
        // dismissed
      }
    } else {
      handleDownload();
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-dark-surface pb-28">
      <header className="sticky top-0 z-40 w-full bg-dark-surface/85 backdrop-blur-md border-b border-accent/20">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant/60 text-dark-on-surface hover:border-accent hover:text-accent font-label text-label-sm transition-colors duration-state-change whitespace-nowrap"
            >
              <Icon name="arrow_back" className="w-4 h-4" />
              <span>Village Home</span>
            </button>
            <div className="flex items-center gap-gutter-sm">
              <Icon name="photo_camera" filled className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Christmas Photo Studio
              </span>
            </div>
          </div>

          <div
            className="inline-flex rounded-full bg-dark-surface-container-lowest p-gutter-xs border border-accent/30"
            role="group"
            aria-label="Booth mode"
          >
            <button
              type="button"
              onClick={() => {
                setIsStripMode(false);
                stripShotsRef.current = [];
                setStripUrls([]);
              }}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                !isStripMode
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              Single Portrait
            </button>
            <button
              type="button"
              onClick={() => setIsStripMode(true)}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                isStripMode
                  ? 'bg-christmas-red text-snow-white'
                  : 'text-dark-on-surface hover:text-accent'
              }`}
            >
              4-Shot Strip
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-accent">
              North Pole Studio · Processed Locally
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
              Christmas Photo Booth
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Strike a pose with your camera or upload a favorite photo. All frames, filters, and
              stickers are rendered privately in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/40 hover:bg-dark-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              <Icon name="videocam" className="w-4 h-4" />
              <span>Enable Camera</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = facingMode === 'user' ? 'environment' : 'user';
                setFacingMode(next);
                startCamera(next);
              }}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg border border-dark-outline-variant/60 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
            >
              <Icon name="cameraswitch" className="w-4 h-4" />
              <span>Flip Camera</span>
            </button>

            <label className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-tertiary font-label text-label-lg border border-accent/35 hover:border-accent cursor-pointer transition-colors duration-state-change whitespace-nowrap">
              <Icon name="upload" className="w-4 h-4" />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Camera & Interactive Canvas Stage */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="relative w-full aspect-[4/3] rounded-xl bg-dark-surface-container-lowest border border-accent/35 overflow-hidden shadow-2xl flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline muted hidden className="w-full h-full object-cover" />

              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={() => {
                  draggingRef.current = false;
                }}
                onPointerLeave={() => {
                  draggingRef.current = false;
                }}
                className="w-full h-full object-contain cursor-move touch-none"
              />

              {countdownNum !== null && (
                <div className="pointer-events-none absolute inset-0 bg-dark-surface-container-lowest/60 backdrop-blur-sm flex flex-col items-center justify-center gap-gutter-sm">
                  <span className="font-mono text-display-lg text-accent tabular-nums drop-shadow-lg">
                    {countdownNum}
                  </span>
                  <span className="font-headline text-headline-md text-snow-white">Smile!</span>
                </div>
              )}

              {!hasMedia && (
                <div className="absolute inset-0 bg-dark-surface-container/90 flex flex-col items-center justify-center text-center p-gutter-xl gap-gutter-md">
                  <SafeImage
                    src={STITCH_IMAGES.photoBooth}
                    alt="Christmas Photo Studio"
                    className="w-36 h-28 object-cover rounded-md border border-accent/40 shadow-lg"
                    fallbackIcon="photo_camera"
                  />
                  <h2 className="font-headline text-headline-md text-snow-white">
                    Ready for Your Holiday Portrait?
                  </h2>
                  <p className="font-body text-body-md text-dark-on-surface max-w-md">
                    {statusMsg}
                  </p>
                </div>
              )}
            </div>

            {/* Capture & Strip Controls */}
            <div className="rounded-lg bg-dark-surface-container border border-accent/25 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleCaptureClick}
                  className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
                >
                  <Icon name="shutter_speed" className="w-5 h-5" />
                  <span>Take Photo (3s)</span>
                </button>

                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg border border-dark-outline-variant/60 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
                >
                  <Icon name="refresh" className="w-4 h-4" />
                  <span>Retake</span>
                </button>
              </div>

              <div className="flex items-center gap-gutter-sm">
                {isStripMode && (
                  <span className="font-label text-label-sm text-dark-tertiary tabular-nums">
                    Strip: {stripUrls.length} / 4 shots
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg border border-dark-outline-variant/60 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
                >
                  <Icon name="download" className="w-4 h-4" />
                  <span>Save PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-dark-secondary-container text-dark-secondary font-label text-label-lg border border-dark-secondary/35 hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
                >
                  <Icon name="share" className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {isStripMode && (
              <div className="rounded-lg bg-dark-surface-container border border-accent/25 p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-accent uppercase tracking-wider">
                    4-Shot Photo Strip Builder
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      stripShotsRef.current = [];
                      setStripUrls([]);
                      renderCanvas();
                    }}
                    className="font-label text-label-sm text-dark-on-surface-variant hover:text-snow-white"
                  >
                    Clear Strip
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-gutter-sm">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="aspect-[4/3] rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant/50 flex items-center justify-center font-label text-label-sm text-dark-on-surface-variant overflow-hidden"
                    >
                      {stripUrls[i] ? (
                        <img
                          src={stripUrls[i]}
                          alt={`Strip shot ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{i + 1}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Frames, Stickers & Adjustments Panel */}
          <aside className="lg:col-span-5 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-lg shadow-xl flex flex-col gap-gutter-lg">
            {/* 1. Christmas Frames */}
            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-snow-white">Christmas Frames</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-xs">
                {FRAMES.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => setActiveFrame(fr.id)}
                    className={`px-gutter-sm py-gutter-xs rounded-md font-label text-label-sm border transition-colors ${
                      activeFrame === fr.id
                        ? 'bg-christmas-red text-snow-white border-accent/40'
                        : 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant/50 hover:border-accent'
                    }`}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Draggable Stickers */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-snow-white">
                  Stickers &amp; Props
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setStickers([]);
                    setSelectedStickerIdx(-1);
                  }}
                  className="font-label text-label-sm text-dark-on-surface-variant hover:text-accent"
                >
                  Clear All
                </button>
              </div>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Click a prop to place it, then drag it directly on the photo.
              </p>
              <div className="grid grid-cols-4 gap-gutter-xs">
                {STICKERS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleAddSticker(st.id)}
                    className="px-gutter-xs py-gutter-sm rounded-md bg-dark-surface-container-high hover:border-accent border border-dark-outline-variant/50 font-label text-label-sm text-snow-white"
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
                <span className="font-label text-label-sm text-dark-on-surface">Sticker Size</span>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={stickerScale}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setStickerScale(val);
                    if (selectedStickerIdx >= 0) {
                      setStickers((prev) =>
                        prev.map((st, idx) =>
                          idx === selectedStickerIdx ? { ...st, scale: val } : st
                        )
                      );
                    }
                  }}
                  className="w-40 accent-accent"
                />
              </label>
            </div>

            {/* 3. Filters & Adjustments */}
            <div className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-snow-white">
                Filters &amp; Caption
              </h2>
              <div className="grid grid-cols-3 gap-gutter-xs">
                {FILTERS.map((fl) => (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => setActiveFilter(fl.id)}
                    className={`px-gutter-sm py-gutter-xs rounded-md font-label text-label-sm border transition-colors ${
                      activeFilter === fl.id
                        ? 'bg-christmas-red text-snow-white border-accent/40'
                        : 'bg-dark-surface-container-high text-dark-on-surface border-dark-outline-variant/50 hover:border-accent'
                    }`}
                  >
                    {fl.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <label className="flex items-center justify-between gap-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface">Brightness</span>
                  <input
                    type="range"
                    min={60}
                    max={150}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-44 accent-accent"
                  />
                </label>
                <label className="flex items-center justify-between gap-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface">Contrast</span>
                  <input
                    type="range"
                    min={60}
                    max={150}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-44 accent-accent"
                  />
                </label>
                <label className="flex items-center justify-between gap-gutter-md">
                  <span className="font-label text-label-sm text-dark-on-surface">Zoom / Crop</span>
                  <input
                    type="range"
                    min={1}
                    max={1.6}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-44 accent-accent"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <span className="font-label text-label-sm text-dark-on-surface">
                  Personalized Holiday Text
                </span>
                <input
                  type="text"
                  maxLength={42}
                  value={customCaption}
                  onChange={(e) => setCustomCaption(e.target.value)}
                  placeholder="Merry Christmas from North Pole Square!"
                  className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant px-3 py-2 text-snow-white font-body text-body-md focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>
            </div>

            {feedback && (
              <p className="font-body text-body-md text-dark-tertiary" role="status">
                {feedback}
              </p>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
};
