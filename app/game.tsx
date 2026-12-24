"use client";

import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Locale } from "./locale";
import { messages } from "./messages";

type DevicePosture = EventTarget & { readonly type: string };

type Phase = "ready" | "playing" | "gameover";
type Pipe = { x: number; top: number; passed: boolean };
type LanguagePreference = Locale | "auto";

const LANGUAGE_KEY = "flappy-syumai-language";
const BEST_KEY = "flappy-syumai-best";

function readSetting(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Keep the current game playable when the browser blocks storage.
  }
}

const WIDTH = 390;
const HEIGHT = 540;
const BIRD = 42;
const PIPE_WIDTH = 64;
const GAP = 150;
const GRAVITY = 0.38;
const FLAP = -6.9;
const BIRD_X = 48;
const MAX_DEVICE_PIXEL_RATIO = 3;
const MAX_MOBILE_DEVICE_PIXEL_RATIO = 2;

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function prepareCanvas(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  const maxDevicePixelRatio = window.matchMedia("(max-width: 820px)").matches
    ? MAX_MOBILE_DEVICE_PIXEL_RATIO
    : MAX_DEVICE_PIXEL_RATIO;
  const devicePixelRatio = Math.min(window.devicePixelRatio || 1, maxDevicePixelRatio);
  const displayWidth = Math.max(1, Math.round(canvas.clientWidth));
  const displayHeight = Math.max(1, Math.round(canvas.clientHeight));
  const renderWidth = Math.round(displayWidth * devicePixelRatio);
  const renderHeight = Math.round(displayHeight * devicePixelRatio);

  if (canvas.width !== renderWidth || canvas.height !== renderHeight) {
    canvas.width = renderWidth;
    canvas.height = renderHeight;
  }

  context.setTransform(renderWidth / WIDTH, 0, 0, renderHeight / HEIGHT, 0, 0);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  return context;
}

export default function Game({ locale: browserLocale }: { locale: Locale }) {
  const [preference, setPreference] = useState<LanguagePreference>("auto");
  const locale = preference === "auto" ? browserLocale : preference;
  const text = messages[locale];
  const canvasText = useRef(text);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spriteRef = useRef<HTMLImageElement | null>(null);
  const velocity = useRef(0);
  const phaseRef = useRef<Phase>("ready");
  const birdYRef = useRef(222);
  const pipesRef = useRef<Pipe[]>([]);
  const scoreRef = useRef(0);
  const raf = useRef<number | null>(null);
  const lastTime = useRef(0);
  const nextPipe = useRef(0);
  const pointerDownHandled = useRef(false);

  function selectLanguage(language: LanguagePreference) {
    setPreference(language);
    saveSetting(LANGUAGE_KEY, language === "auto" ? null : language);
  }

  useEffect(() => {
    const restoreLanguage = () => {
      const saved = readSetting(LANGUAGE_KEY);
      setPreference(saved === "ja" || saved === "en" ? saved : "auto");
    };
    const frame = requestAnimationFrame(restoreLanguage);
    const onStorage = (event: StorageEvent) => {
      if (event.key === LANGUAGE_KEY || event.key === null) restoreLanguage();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const drawScene = useCallback(
    (birdY = birdYRef.current, pipes = pipesRef.current, currentScore = scoreRef.current) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = prepareCanvas(canvas);
      if (!context) return;

      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.restore();
      const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(0, "#97dbeb");
      sky.addColorStop(0.7, "#c7e292");
      sky.addColorStop(1, "#b6d47f");
      context.fillStyle = sky;
      context.fillRect(0, 0, WIDTH, HEIGHT);

      context.fillStyle = "#ffdc69";
      context.beginPath();
      context.arc(WIDTH - 62, 67, 24, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#ffdc6945";
      context.lineWidth = 8;
      context.beginPath();
      context.arc(WIDTH - 62, 67, 29, 0, Math.PI * 2);
      context.stroke();

      context.strokeStyle = "rgba(255,255,255,.58)";
      context.lineWidth = 8;
      context.lineCap = "round";
      [
        [74, 107, 92],
        [212, 164, -16],
        [326, 244, 18],
      ].forEach(([x, y, angle]) => {
        context.save();
        context.translate(x, y);
        context.rotate((angle * Math.PI) / 180);
        context.beginPath();
        context.arc(0, 0, 25, Math.PI * 0.1, Math.PI * 1.2);
        context.stroke();
        context.restore();
      });

      pipes.forEach((pipe) => {
        const drawPipe = (y: number, height: number, capAtBottom: boolean) => {
          context.fillStyle = "#4e9f43";
          context.fillRect(pipe.x, y, PIPE_WIDTH, height);
          context.fillStyle = "#72bd56";
          for (let stripe = pipe.x + 14; stripe < pipe.x + PIPE_WIDTH; stripe += 22)
            context.fillRect(stripe, y, 8, height);
          context.strokeStyle = "#31733a";
          context.lineWidth = 4;
          context.strokeRect(pipe.x + 2, y - 2, PIPE_WIDTH - 4, height + 4);
          context.fillStyle = "#77bf54";
          const capY = capAtBottom ? y + height - 22 : y;
          context.fillRect(pipe.x - 8, capY, PIPE_WIDTH + 16, 22);
          context.strokeRect(pipe.x - 6, capY + 2, PIPE_WIDTH + 12, 18);
        };
        drawPipe(0, pipe.top, true);
        drawPipe(pipe.top + GAP, HEIGHT - pipe.top - GAP, false);
      });

      const sprite = spriteRef.current;
      context.save();
      context.translate(BIRD_X + 24, birdY + 24);
      context.rotate(phaseRef.current === "playing" ? -0.18 : 0);
      context.shadowColor = "#4b6a4e";
      context.shadowOffsetY = 4;
      context.shadowBlur = 0;
      if (sprite?.complete) context.drawImage(sprite, -24, -24, 48, 48);
      else {
        context.fillStyle = "#f6efcf";
        roundedRect(context, -21, -21, 42, 42, 10);
        context.fill();
      }
      context.restore();

      context.textAlign = "center";
      context.font = '700 48px "Fredoka", sans-serif';
      context.lineWidth = 5;
      context.strokeStyle = "#5292a5";
      context.strokeText(String(currentScore), WIDTH / 2, 61);
      context.fillStyle = "#fff";
      context.fillText(String(currentScore), WIDTH / 2, 61);

      if (phaseRef.current === "ready") {
        roundedRect(context, 82, 222, 226, 83, 15);
        context.fillStyle = "#fff9df";
        context.fill();
        context.strokeStyle = "#223a31";
        context.lineWidth = 4;
        context.stroke();
        context.fillStyle = "#223a31";
        context.font = '700 20px "Fredoka", sans-serif';
        context.fillText(canvasText.current.tap, WIDTH / 2, 255);
        context.font = '700 13px "Zen Maru Gothic", sans-serif';
        context.fillText(canvasText.current.keys, WIDTH / 2, 280);
      }
    },
    [],
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = text.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", text.description);
    // Redraw the instructions without restarting the active animation loop.
    canvasText.current = text;
    if (phaseRef.current === "ready") drawScene();
  }, [drawScene, locale, text]);

  useEffect(() => {
    const sprite = new Image();
    sprite.src = "/syumai.png";
    sprite.onload = () => drawScene();
    spriteRef.current = sprite;
    drawScene();
  }, [drawScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const redraw = () => drawScene();
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    window.addEventListener("resize", redraw);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", redraw);
    };
  }, [drawScene]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setBest(Number(readSetting(BEST_KEY)) || 0);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
    drawScene();
  }, [drawScene, phase]);

  const stop = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    phaseRef.current = "gameover";
    setPhase("gameover");
    const finalScore = scoreRef.current;
    setBest((old) => {
      const next = Math.max(old, finalScore);
      saveSetting(BEST_KEY, String(next));
      return next;
    });
  }, []);

  const loop = useCallback(
    function loop(time: number) {
      if (!lastTime.current) lastTime.current = time;
      const multiplier = Math.min(2, (time - lastTime.current) / 16.67);
      lastTime.current = time;
      velocity.current += GRAVITY * multiplier;
      const newY = birdYRef.current + velocity.current * multiplier;
      birdYRef.current = newY;

      let nextPipes = pipesRef.current
        .map((pipe) => ({ ...pipe, x: pipe.x - 2.25 * multiplier }))
        .filter((pipe) => pipe.x > -PIPE_WIDTH - 8);

      if (time > nextPipe.current) {
        const top = 85 + Math.random() * 220;
        nextPipes = [...nextPipes, { x: WIDTH + 12, top, passed: false }];
        nextPipe.current = time + 1420;
      }

      let nextScore = scoreRef.current;
      nextPipes = nextPipes.map((pipe) => {
        if (!pipe.passed && pipe.x + PIPE_WIDTH < 76) {
          nextScore += 1;
          return { ...pipe, passed: true };
        }
        return pipe;
      });

      const hitPipe = nextPipes.some((pipe) => {
        const horizontal = BIRD_X + BIRD > pipe.x && BIRD_X < pipe.x + PIPE_WIDTH;
        const vertical = newY < pipe.top || newY + BIRD > pipe.top + GAP;
        return horizontal && vertical;
      });

      pipesRef.current = nextPipes;
      if (nextScore !== scoreRef.current) {
        scoreRef.current = nextScore;
        setScore(nextScore);
      }
      drawScene(newY, nextPipes, nextScore);
      if (newY < 0 || newY + BIRD > HEIGHT || hitPipe) {
        stop();
        return;
      }
      raf.current = requestAnimationFrame(loop);
    },
    [drawScene, stop],
  );

  const start = useCallback(() => {
    if (phaseRef.current === "playing") {
      velocity.current = FLAP;
      return;
    }
    velocity.current = FLAP;
    birdYRef.current = 222;
    pipesRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    phaseRef.current = "playing";
    setPhase("playing");
    lastTime.current = 0;
    nextPipe.current = performance.now() + 900;
    drawScene(222, [], 0);
    raf.current = requestAnimationFrame(loop);
  }, [drawScene, loop]);

  const handleBoardAction = useCallback(() => {
    if (phaseRef.current !== "gameover") start();
  }, [start]);

  const handleBoardPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!event.isPrimary || event.button !== 0) return;
      pointerDownHandled.current = true;
      handleBoardAction();
    },
    [handleBoardAction],
  );

  const handleBoardClick = useCallback(() => {
    if (pointerDownHandled.current) {
      pointerDownHandled.current = false;
      return;
    }
    handleBoardAction();
  }, [handleBoardAction]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest(".language-picker")) return;
      if (phaseRef.current === "gameover") {
        if (event.code === "KeyR") {
          event.preventDefault();
          start();
        }
        return;
      }
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [start]);

  useEffect(() => {
    const posture = (navigator as Navigator & { readonly devicePosture?: DevicePosture })
      .devicePosture;
    if (!posture) return;

    let previousType = posture.type;
    const onPostureChange = () => {
      const nextType = posture.type;
      const folded = previousType === "continuous" && nextType === "folded";
      const unfolded = previousType === "folded" && nextType === "continuous";
      previousType = nextType;
      if (folded || unfolded) handleBoardAction();
    };

    posture.addEventListener("change", onPostureChange);
    return () => posture.removeEventListener("change", onPostureChange);
  }, [handleBoardAction]);

  function shareScore() {
    const params = new URLSearchParams({
      text: `${text.post(score)} #flappysyumai`,
      url: window.location.href,
    });
    window.open(
      `https://twitter.com/intent/tweet?${params.toString()}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <main className="arcade-shell">
      <div className="language-picker" role="group" aria-label={text.language}>
        {(["auto", "ja", "en"] as const).map((language) => (
          <button
            type="button"
            key={language}
            lang={language === "auto" ? locale : language}
            aria-pressed={preference === language}
            onClick={(event) => {
              selectLanguage(language);
              if (event.detail > 0) event.currentTarget.blur();
            }}
          >
            {language === "auto" ? text.auto : language === "ja" ? "日本語" : "English"}
          </button>
        ))}
      </div>
      <section className="intro">
        <p className="eyebrow">{text.tagline}</p>
        <h1>
          Flappy <span>syumai</span>
        </h1>
        <p className="lead">{text.intro}</p>
        <div className="how-to">
          <kbd>SPACE</kbd>
          <span>{text.controls}</span>
        </div>
        <div className="flavor-tags">
          {text.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </section>

      <section className="game-card" aria-label={text.game}>
        <div className="game-topbar">
          <span>FLAPPY SYUMAI</span>
          <span>
            {text.bestLabel} {best}
          </span>
        </div>
        <div className="game-stage">
          <button
            className="game-board"
            onPointerDown={handleBoardPointerDown}
            onClick={handleBoardClick}
            aria-label={text.board}
          >
            <canvas ref={canvasRef} className="game-canvas" aria-hidden="true" />
          </button>
          {phase === "gameover" && (
            <div className="result-overlay" role="dialog" aria-label={text.result}>
              <p>{text.gameOver}</p>
              <h2>
                <strong>{score}</strong> {text.unit(score)}!
              </h2>
              <span>{text.sharePrompt}</span>
              <button className="share-button" onClick={shareScore}>
                <span aria-hidden="true">𝕏</span> {text.share}
              </button>
              <button className="restart-button" onClick={start}>
                {text.retry} <kbd>R</kbd>
              </button>
            </div>
          )}
        </div>
        <div className="game-footer">
          <span>{text.best}</span>
          <strong>{best}</strong>
          <span>{text.unit(best)}</span>
        </div>
      </section>

      <aside className="share-card">
        <p className="eyebrow">{text.ready}</p>
        <h2>{text.goal}</h2>
        <p>{text.hint}</p>
      </aside>
      <a
        className="github-link"
        href="https://github.com/syumai/flappy-syumai"
        aria-label={text.github}
        target="_blank"
        rel="noopener noreferrer"
      />
    </main>
  );
}
