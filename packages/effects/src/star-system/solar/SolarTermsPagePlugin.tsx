import { useEffect, useRef, useState } from 'react';
import type { BodySpec } from '../spec';
import type { PagePlugin } from '../page-plugin';
import type { SimulationClock } from '../simulation-clock';
import { TermControls } from './TermControls';
import {
  TERM_KEYS,
  findTermDay,
  sunLongitudeAtDays,
} from './terms';

function SolarTermsDashboard({
  simulation,
  earth,
}: {
  simulation: SimulationClock;
  earth: BodySpec;
}) {
  const earthElements = earth.orbit?.elements;
  const [termIndex, setTermIndex] = useState(0);
  const [running, setRunning] = useState(simulation.running);
  const [speed, setSpeed] = useState(simulation.speed);
  const [selectedTerm, setSelectedTerm] = useState<number | null>(null);
  const solarLongitudeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!earthElements) return;
    let lastTerm = -1;
    let lastLongitude = '';
    return simulation.subscribe((snapshot) => {
      const longitude = sunLongitudeAtDays(
        earthElements,
        snapshot.days,
      );
      const index = Math.floor(longitude / 15) % 24;
      if (index !== lastTerm) {
        lastTerm = index;
        setTermIndex(index);
      }
      const text = `${Math.round(longitude) % 360}°`;
      if (solarLongitudeRef.current && text !== lastLongitude) {
        lastLongitude = text;
        solarLongitudeRef.current.textContent = text;
      }
      setRunning((value) =>
        value === snapshot.running ? value : snapshot.running,
      );
      setSpeed((value) =>
        value === snapshot.speed ? value : snapshot.speed,
      );
    });
  }, [earthElements, simulation]);

  if (!earthElements) return null;

  const selectTerm = (value: string) => {
    if (value === 'current') {
      simulation.resetToNow();
      simulation.setRunning(false);
      setSelectedTerm(null);
      return;
    }
    const index = Number(value);
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= TERM_KEYS.length
    ) {
      return;
    }
    const day = findTermDay(
      earthElements,
      0,
      simulation.days,
      index,
    );
    simulation.setDays(day);
    simulation.setRunning(false);
    setSelectedTerm(index);
  };

  const toggleSimulation = () => {
    if (simulation.running) {
      simulation.setRunning(false);
      return;
    }
    setSelectedTerm(null);
    simulation.setRunning(true);
  };

  return (
    <TermControls
      displayTerm={selectedTerm ?? termIndex}
      simulating={running}
      simulationSpeed={speed}
      solarLongitudeRef={solarLongitudeRef}
      onSelectTerm={selectTerm}
      onSimulate={toggleSimulation}
      onSpeed={() => simulation.cycleSpeed()}
    />
  );
}

export function createSolarTermsPagePlugin(earth: BodySpec): PagePlugin {
  return {
    id: 'solar-terms',
    render: (context) => (
      <SolarTermsDashboard
        simulation={context.simulation}
        earth={earth}
      />
    ),
  };
}
