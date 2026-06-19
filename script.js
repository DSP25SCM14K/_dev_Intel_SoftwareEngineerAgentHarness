const phrases = [
  "planning loops with guarded tool access",
  "MCP connectors with typed contracts",
  "context windows trimmed before they drift",
  "sandboxed subprocesses with audit trails",
  "model routing behind one clean abstraction",
  "replayable traces for every surprising run"
];

const rotatingSignal = document.getElementById("rotating-signal");
let phraseIndex = 0;

setInterval(() => {
  if (!rotatingSignal) return;
  phraseIndex = (phraseIndex + 1) % phrases.length;
  rotatingSignal.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(-6px)" }
    ],
    { duration: 180, easing: "ease-out" }
  ).onfinish = () => {
    rotatingSignal.textContent = phrases[phraseIndex];
    rotatingSignal.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: 240, easing: "ease-out" }
    );
  };
}, 2600);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const metricObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = entry.target;
      const endValue = Number(target.dataset.count || 0);
      const suffix = target.dataset.suffix || "";
      const startTime = performance.now();
      const duration = 1200;

      const update = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        target.textContent = `${Math.round(eased * endValue)}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
      };

      requestAnimationFrame(update);
      metricObserver.unobserve(target);
    });
  },
  { threshold: 0.7 }
);

document.querySelectorAll("[data-count]").forEach((metric) => metricObserver.observe(metric));

document.querySelectorAll("[data-tilt-card]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1200px) rotateX(${y * -5}deg) rotateY(${x * 6}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    document.querySelectorAll(".project-card").forEach((card) => {
      const categories = card.dataset.category || "";
      card.hidden = !(filter === "all" || categories.split(" ").includes(filter));
    });
  });
});

const canvas = document.getElementById("agent-canvas");
const context = canvas.getContext("2d");
const nodes = [];
const packets = [];
let width = 0;
let height = 0;
let deviceRatio = Math.min(window.devicePixelRatio || 1, 2);

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  deviceRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * deviceRatio);
  canvas.height = Math.floor(height * deviceRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(deviceRatio, 0, 0, deviceRatio, 0, 0);
}

function seedGraph() {
  nodes.length = 0;
  packets.length = 0;
  const columns = 6;
  const rows = 4;
  for (let column = 0; column < columns; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      nodes.push({
        x: width * (0.1 + column * 0.16) + (Math.random() - 0.5) * 24,
        y: height * (0.2 + row * 0.15) + (Math.random() - 0.5) * 24,
        radius: 2 + Math.random() * 3,
        hue: [196, 164, 258, 38][(column + row) % 4]
      });
    }
  }

  const count = Math.min(90, Math.max(48, Math.floor(width / 18)));
  for (let index = 0; index < count; index += 1) {
    packets.push({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: 0.55 + Math.random() * 1.8,
      lane: Math.floor(Math.random() * 7),
      size: 1 + Math.random() * 2.4,
      hue: [196, 184, 258, 38][index % 4],
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawGrid() {
  context.save();
  context.globalAlpha = 0.35;
  context.strokeStyle = "rgba(130, 180, 230, 0.1)";
  context.lineWidth = 1;
  for (let y = 88; y < height; y += 92) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  for (let x = 78; x < width; x += 116) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  context.restore();
}

function drawGraph(time) {
  context.save();
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    for (let j = i + 1; j < nodes.length; j += 1) {
      const other = nodes[j];
      const distance = Math.hypot(node.x - other.x, node.y - other.y);
      if (distance < 210) {
        context.beginPath();
        context.strokeStyle = `rgba(35, 220, 255, ${0.08 - distance / 4000})`;
        context.lineWidth = 1;
        context.moveTo(node.x, node.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }

    const pulse = Math.sin(time * 0.002 + i) * 0.8;
    context.beginPath();
    context.fillStyle = `hsl(${node.hue} 92% 60%)`;
    context.shadowColor = `hsl(${node.hue} 92% 60%)`;
    context.shadowBlur = 16;
    context.arc(node.x, node.y, node.radius + pulse, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawPackets(time) {
  packets.forEach((packet, index) => {
    const laneY = height * 0.16 + packet.lane * height * 0.1;
    const wave = Math.sin(time * 0.0017 + packet.phase) * 12;
    const y = (packet.y * 0.25 + laneY * 0.75) + wave;
    const color = `hsl(${packet.hue} 92% 61%)`;

    context.beginPath();
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = 14;
    context.arc(packet.x, y, packet.size, 0, Math.PI * 2);
    context.fill();

    if (index % 3 === 0) {
      context.beginPath();
      context.strokeStyle = `hsla(${packet.hue} 92% 61% / 0.22)`;
      context.lineWidth = 1;
      context.moveTo(packet.x - 58, y);
      context.lineTo(packet.x - 8, y);
      context.stroke();
    }

    packet.x += packet.speed;
    if (packet.x > width + 80) {
      packet.x = -80;
      packet.y = Math.random() * height;
    }
  });
}

function drawOrbit(time) {
  const cx = width * 0.66;
  const cy = height * 0.42;
  context.save();
  context.strokeStyle = "rgba(158, 123, 255, 0.16)";
  context.lineWidth = 2;
  for (let ring = 0; ring < 4; ring += 1) {
    const radius = 54 + ring * 48 + Math.sin(time * 0.002 + ring) * 6;
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

function render(time) {
  context.clearRect(0, 0, width, height);
  drawGrid();
  drawOrbit(time);
  drawGraph(time);
  drawPackets(time);
  requestAnimationFrame(render);
}

resizeCanvas();
seedGraph();
requestAnimationFrame(render);

window.addEventListener("resize", () => {
  resizeCanvas();
  seedGraph();
});
