import { rgba } from '@/lib/canvas';
import { useAnimatedCanvas } from '@/lib/useAnimatedCanvas';

const GOLD = '230, 180, 95';
const WARM = '216, 154, 107';
const OK = '125, 214, 164';
const CYAN = '120, 215, 194';
const SOCIETY = '168, 130, 255';
const BASE_W = 1200;
const BASE_H = 800;
const START_ANGLE = 0;
const YEAR_ANGLE_STEP = 1.25;

type OrbitEvent = {
  label: string;
  angle: number;
  planetRadius: number;
};

type Orbit = {
  radius: number;
  year?: string;
  color: string;
  dashed?: boolean;
  future?: boolean;
  events: OrbitEvent[];
};

const ORBITS: Orbit[] = [
  {
    radius: 120,
    year: '2022',
    color: GOLD,
    events: [{ label: 'ChatGPT', angle: START_ANGLE, planetRadius: 2 }],
  },
  {
    radius: 172,
    year: '2023',
    color: WARM,
    events: [{ label: 'GPT-4与Agent雏形', angle: START_ANGLE + YEAR_ANGLE_STEP, planetRadius: 3 }],
  },
  {
    radius: 224,
    year: '2024',
    color: OK,
    events: [
      { label: '多模态与思维链', angle: START_ANGLE + YEAR_ANGLE_STEP * 2, planetRadius: 4 },
    ],
  },
  {
    radius: 276,
    year: '2025',
    color: CYAN,
    events: [
      { label: '开源与Agent兴起', angle: START_ANGLE + YEAR_ANGLE_STEP * 3, planetRadius: 5 },
    ],
  },
  {
    radius: 328,
    year: '2026',
    color: OK,
    events: [
      { label: 'Coding能力跃升', angle: START_ANGLE + YEAR_ANGLE_STEP * 4, planetRadius: 5 },
      { label: 'Personal Agent', angle: START_ANGLE + YEAR_ANGLE_STEP * 4 + 0.24, planetRadius: 5 },
      { label: '科学领域应用', angle: START_ANGLE + YEAR_ANGLE_STEP * 4 + 0.48, planetRadius: 5 },
    ],
  },
  {
    radius: 380,
    color: SOCIETY,
    dashed: true,
    future: true,
    events: [
      {
        label: 'Agent Society\nRSI → AGI → ASI',
        angle: START_ANGLE + YEAR_ANGLE_STEP * 5 - 0.25,
        planetRadius: 5,
      },
    ],
  },
];

const PARTICLES = Array.from({ length: 42 }, (_, index) => ({
  angle: (index / 42) * Math.PI * 2 + index * 0.17,
  radiusX: 250 + (index % 5) * 40,
  radiusY: 125 + (index % 4) * 28,
  speed: 0.025 + (index % 7) * 0.006,
  size: 1.2 + (index % 3) * 0.8,
  phase: index * 0.7,
  cyan: index % 3 === 0,
}));

function drawEffect(ctx: CanvasRenderingContext2D, time: number) {
  const cx = BASE_W / 2;
  const cy = BASE_H / 2;
  const pulse = 0.5 + 0.5 * Math.sin(time * 0.8);

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 470);
  glow.addColorStop(0, rgba(GOLD, 0.08 + pulse * 0.03));
  glow.addColorStop(0.45, rgba(CYAN, 0.035));
  glow.addColorStop(1, rgba(CYAN, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  ORBITS.forEach((orbit, index) => {
    const radiusX = orbit.radius * 1.48;
    const radiusY = orbit.radius * 0.56;
    const orbitPulse = 0.5 + 0.5 * Math.sin(time * 0.8 + index * 0.9);
    ctx.strokeStyle = rgba(
      orbit.color,
      orbit.future ? 0.16 + orbitPulse * 0.06 : 0.1 + orbitPulse * 0.035 - index * 0.012,
    );
    ctx.lineWidth = 1;
    if (orbit.dashed) {
      ctx.setLineDash([5, 7]);
      if (orbit.future) ctx.lineDashOffset = -time * 12;
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    orbit.events.forEach((event, eventIndex) => {
      const planetX = cx + Math.cos(event.angle) * radiusX;
      const planetY = cy + Math.sin(event.angle) * radiusY;
      const planetRadius = event.planetRadius;
      const coreRadius = orbit.future ? planetRadius * 1.3 : planetRadius;

      if (orbit.future) {
        const futurePulse = 0.5 + 0.5 * Math.sin(time * 1.4);
        const haloRadius = coreRadius * (3 + futurePulse);
        const halo = ctx.createRadialGradient(
          planetX,
          planetY,
          coreRadius * 0.5,
          planetX,
          planetY,
          haloRadius,
        );
        halo.addColorStop(0, rgba(orbit.color, 0.34 + futurePulse * 0.12));
        halo.addColorStop(0.5, rgba(orbit.color, 0.12));
        halo.addColorStop(1, rgba(orbit.color, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(planetX, planetY, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgba(orbit.color, 0.55);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -time * 14;
        ctx.beginPath();
        ctx.arc(planetX, planetY, coreRadius * 1.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
      } else {
        ctx.fillStyle = rgba(orbit.color, 0.1);
        ctx.beginPath();
        ctx.arc(planetX, planetY, planetRadius * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = rgba(orbit.color, 0.96);
      ctx.beginPath();
      ctx.arc(planetX, planetY, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.arc(
        planetX - coreRadius * 0.3,
        planetY - coreRadius * 0.3,
        coreRadius * 0.28,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      const eventLines = event.label.split('\n').map((text) => ({ text, size: 12 }));
      const lines =
        eventIndex === 0 && orbit.year
          ? [{ text: orbit.year, size: 11 }, ...eventLines]
          : eventLines;
      let lineY = planetY + coreRadius + 16;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(7, 10, 14, 0.82)';
      ctx.fillStyle = rgba(orbit.color, orbit.future ? 1 : 0.95);

      for (const line of lines) {
        ctx.font = `${orbit.future ? 500 : 400} ${line.size}px "SF Mono", "JetBrains Mono", Menlo, monospace`;
        const textWidth = ctx.measureText(line.text).width;
        const labelX = Math.min(
          BASE_W - textWidth / 2 - 8,
          Math.max(textWidth / 2 + 8, planetX),
        );
        ctx.strokeText(line.text, labelX, lineY);
        ctx.fillText(line.text, labelX, lineY);
        lineY += 16;
      }

      ctx.lineJoin = 'miter';
      ctx.restore();
    });
  });

  PARTICLES.forEach((particle) => {
    const angle = particle.angle + time * particle.speed;
    const x = cx + Math.cos(angle) * particle.radiusX;
    const y = cy + Math.sin(angle) * particle.radiusY;
    const alpha = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(time * 1.1 + particle.phase));
    ctx.fillStyle = rgba(particle.cyan ? CYAN : GOLD, alpha);
    ctx.beginPath();
    ctx.arc(x, y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function ClosingEffect() {
  const { stageRef, canvasRef } = useAnimatedCanvas(drawEffect, BASE_W, BASE_H);

  return (
    <div className="closing-effect" ref={stageRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
