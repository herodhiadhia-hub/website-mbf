document.addEventListener("DOMContentLoaded", () => {
  // UBAH BARIS KE-2 INI SAJA:
const targetIds = ["beranda","tentang", "maskot", "sub-events", "sponsor", "footer"];
  const colors = ["#30D6BB", "#44693D", "#6B5238", "#E6D7C3", "#d97724"];

  class Leaf {
    constructor(canvas) {
      this.canvas = canvas;
      this.reset();
      this.y = Math.random() * (this.canvas.height || 500);
    }

    reset() {
      this.x = Math.random() * this.canvas.width;
      this.y = -25;
      this.size = Math.random() * 10 + 7;
      this.speedY = Math.random() * 1.5 + 0.8;
      this.speedX = Math.random() * 1 - 0.5;
      this.angle = Math.random() * 360;
      this.spin = Math.random() * 2 - 1;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.sway = Math.random() * 0.05;
      this.swayStep = Math.random() * Math.PI * 2;

      // Kecepatan tambahan akibat dorongan kursor
      this.vx = 0;
      this.vy = 0;
    }

    // Parameter 'mouse' ditambahkan di sini
    update(mouse) {
      this.swayStep += this.sway;

      // 1. Cek jarak antara daun dan kursor
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.hypot(dx, dy);
        const repelRadius = 100; // Jarak sensitivitas kursor (dalam pixel)

        // 2. Jika kursor mendekat, dorong daun menjauh
        if (distance < repelRadius && distance > 0) {
          const force = (repelRadius - distance) / repelRadius;
          const pushStrength = 1.8; // Kekuatan angin dari kursor
          this.vx += (dx / distance) * force * pushStrength;
          this.vy += (dy / distance) * force * pushStrength;
          this.angle += this.spin * 3; // Berputar lebih cepat saat tertiup kursor
        }
      }

      // 3. Terapkan gerakan jatuh normal + dorongan kursor
      this.x += this.speedX + Math.sin(this.swayStep) * 0.8 + this.vx;
      this.y += this.speedY + this.vy;
      this.angle += this.spin;

      // Perlambat dorongan kursor secara bertahap (efek gesekan udara)
      this.vx *= 0.92;
      this.vy *= 0.92;

      // Reset jika keluar batas bawah atau terlalu jauh ke samping
      if (
        this.y > this.canvas.height + 25 ||
        this.x < -50 ||
        this.x > this.canvas.width + 50
      ) {
        this.reset();
      }
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.angle * Math.PI) / 180);
      ctx.fillStyle = this.color;

      ctx.beginPath();
      ctx.moveTo(0, -this.size);
      ctx.quadraticCurveTo(this.size * 0.9, 0, 0, this.size);
      ctx.quadraticCurveTo(-this.size * 0.9, 0, 0, -this.size);
      ctx.fill();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -this.size * 0.7);
      ctx.lineTo(0, this.size * 1.3);
      ctx.stroke();

      ctx.restore();
    }
  }

  targetIds.forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;

    const canvas = document.createElement("canvas");
    canvas.classList.add("leaf-canvas");
    section.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const leaves = [];
    const leafCount = window.innerWidth < 768 ? 15 : 7;

    // Objek penyimpan posisi kursor khusus di dalam section ini
    const mouse = { x: null, y: null };

    // Pantau pergerakan kursor di atas section (meski canvas punya pointer-events: none)
    section.addEventListener("mousemove", (e) => {
      const rect = section.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    section.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    function resize() {
      canvas.width = section.offsetWidth || window.innerWidth;
      canvas.height = section.offsetHeight || 500;
    }
    resize();

    new ResizeObserver(() => resize()).observe(section);

    for (let i = 0; i < leafCount; i++) {
      leaves.push(new Leaf(canvas));
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      leaves.forEach((leaf) => {
        leaf.update(mouse); // Kirim posisi mouse ke setiap daun
        leaf.draw(ctx);
      });
      requestAnimationFrame(animate);
    }

    animate();
  });
});
