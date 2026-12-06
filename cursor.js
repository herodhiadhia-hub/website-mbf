(() => {
  const JUMLAH = 7;

  // buat canvas otomatis
  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let w, h, dpr;
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  function gerak(e) {
    const t = e.touches ? e.touches[0] : e;
    mouse.x = t.clientX;
    mouse.y = t.clientY;
  }
  addEventListener("mousemove", gerak);
  addEventListener("touchmove", gerak, { passive: true });
  addEventListener("touchstart", gerak, { passive: true });

  const kunang = Array.from({ length: JUMLAH }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 0,
    vy: 0,
    r: 1.5 + Math.random() * 2.5,
    jarak: 20 + Math.random() * 90,
    sudut: Math.random() * Math.PI * 2,
    kecepatanSudut:
      (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? -1 : 1),
    tarik: 0.004 + Math.random() * 0.01,
    fase: Math.random() * Math.PI * 2,
    kedip: 0.02 + Math.random() * 0.03,
    hue: 60 + Math.random() * 30,
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    for (const k of kunang) {
      k.sudut += k.kecepatanSudut;
      k.fase += k.kedip;

      const tx = mouse.x + Math.cos(k.sudut) * k.jarak;
      const ty = mouse.y + Math.sin(k.sudut * 1.3) * k.jarak;

      k.vx += (tx - k.x) * k.tarik + (Math.random() - 0.5) * 0.15;
      k.vy += (ty - k.y) * k.tarik + (Math.random() - 0.5) * 0.15;
      k.vx *= 0.94;
      k.vy *= 0.94;
      k.x += k.vx;
      k.y += k.vy;

      const terang = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(k.fase));
      const R = k.r * 8;
      const g = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, R);
      g.addColorStop(0, `hsla(${k.hue},100%,75%,${terang})`);
      g.addColorStop(0.3, `hsla(${k.hue},100%,60%,${terang * 0.35})`);
      g.addColorStop(1, `hsla(${k.hue},100%,50%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(k.x, k.y, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255,255,220,${terang})`;
      ctx.beginPath();
      ctx.arc(k.x, k.y, k.r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  frame();
})();
