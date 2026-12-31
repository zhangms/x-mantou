import type { ReactNode } from 'react';
import type { SimulationClock } from './simulation-clock';

export type PagePluginContext = {
  simulation: SimulationClock;
};

export type PagePlugin = {
  id: string;
  render: (context: PagePluginContext) => ReactNode;
};
