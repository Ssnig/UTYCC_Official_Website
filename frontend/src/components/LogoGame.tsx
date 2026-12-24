import { useEffect, useRef, useState } from 'react';

// Easter-egg canvas game from index.php: catch falling UTYCC logos.
// Opened by dispatching window event 'utycc:logo-spam' (SiteHeader logo clicked 10x).
export default function LogoGame() {
  const [open, setOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const stateRef = useRef<any>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('utycc:logo-spam', show);
    return () => window.removeEventListener('utycc:logo-spam', show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current!;
    const btn = btnRef.current!;
    const ctx = canvas.getContext('2d')!;

    const s = {
      score: 0, active: true, raf: 0, spawn: 0 as any,
      catcher: { x: 150, y: 350, width: 60, height: 10, color: '#3b82f6' },
      logos: [] as any[],
    };
    stateRef.current = s;

    const logoImg = new Image();
    logoImg.src = '/Img/logo/utycc_logo_favicon/favicon.ico';

    const resize = () => {
      const buttonHeight = btn.offsetHeight;
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight - buttonHeight;
      s.catcher.y = canvas.height - 20;
      s.catcher.x = canvas.width / 2 - s.catcher.width / 2;
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = () => {
      if (!s.active) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = s.catcher.color;
      ctx.fillRect(s.catcher.x, s.catcher.y, s.catcher.width, s.catcher.height);
      for (let i = s.logos.length - 1; i >= 0; i--) {
        const l = s.logos[i];
        l.y += l.speed;
        if (logoImg.complete) ctx.drawImage(logoImg, l.x, l.y, l.width, l.height);
        if (l.x < s.catcher.x + s.catcher.width && l.x + l.width > s.catcher.x && l.y + l.height > s.catcher.y) {
          s.score++;
          s.logos.splice(i, 1);
        } else if (l.y > canvas.height) {
          s.logos.splice(i, 1);
        }
      }
      ctx.fillStyle = '#1e3a8a';
      ctx.font = '16px Inter, sans-serif';
      ctx.fillText('Score: ' + s.score, 10, 25);
      s.raf = requestAnimationFrame(loop);
    };

    s.spawn = setInterval(() => {
      s.logos.push({ x: Math.random() * (canvas.width - 24), y: -24, width: 24, height: 24, speed: 1.5 + Math.random() * 2 });
    }, 900);
    loop();

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      s.catcher.x = Math.max(0, Math.min(canvas.width - s.catcher.width, e.clientX - rect.left - s.catcher.width / 2));
    };
    canvas.addEventListener('mousemove', onMove);

    return () => {
      s.active = false;
      cancelAnimationFrame(s.raf);
      clearInterval(s.spawn);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMove);
    };
  }, [open]);

  const close = () => {
    const s = stateRef.current;
    if (s) { s.active = false; cancelAnimationFrame(s.raf); clearInterval(s.spawn); }
    setOpen(false);
  };

  if (!open) return null;
  return (
    <div className="game-toast show">
      <button className="close_button2" onClick={close}>Close Game</button>
      <canvas ref={canvasRef} id="gameCanvas" />
    </div>
  );
}
