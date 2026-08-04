export function triggerConfetti(mode: "subtle" | "pro-best" = "subtle") {
  if (typeof window === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "99999";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if (document.body.contains(canvas)) document.body.removeChild(canvas);
    return;
  }

  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);

  // Sleek, curated pro color palettes
  const colors =
    mode === "pro-best"
      ? ["#f59e0b", "#fbbf24", "#00ff88", "#10b981", "#ffffff"]
      : ["#00ff88", "#00e5ff", "#38bdf8"];

  const particleCount = mode === "pro-best" ? 60 : 30;

  const particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    opacity: number;
    life: number;
    maxLife: number;
  }> = [];

  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.random() * 0.8 - 0.4) - Math.PI / 2; // Upward stream
    const speed = mode === "pro-best" ? Math.random() * 10 + 6 : Math.random() * 6 + 4;
    particles.push({
      x: width * 0.5 + (Math.random() * 120 - 60),
      y: height * 0.45,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 3 + 2, // Minimal, clean micro-dots
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      life: 0,
      maxLife: mode === "pro-best" ? 90 + Math.random() * 30 : 60 + Math.random() * 20,
    });
  }

  let animationFrameId: number;

  function render() {
    ctx.clearRect(0, 0, width, height);

    let activeParticles = 0;

    particles.forEach((p) => {
      p.life++;
      if (p.life < p.maxLife) {
        activeParticles++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25; // Subtle gravity
        p.vx *= 0.96; // Smooth deceleration

        const progress = p.life / p.maxLife;
        p.opacity = Math.max(0, 1 - Math.pow(progress, 2));

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    });

    if (activeParticles > 0) {
      animationFrameId = requestAnimationFrame(render);
    } else {
      if (document.body.contains(canvas)) {
        document.body.removeChild(canvas);
      }
    }
  }

  render();
}
