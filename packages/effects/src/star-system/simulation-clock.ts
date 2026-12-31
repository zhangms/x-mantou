import {
  DAY_MS,
  DEFAULT_DAYS_PER_SECOND,
  J2000_MS,
  SIMULATION_SPEEDS,
} from './constants';

export type SimulationSnapshot = {
  days: number;
  speed: number;
  running: boolean;
};

type SimulationListener = (snapshot: SimulationSnapshot) => void;

export type SimulationClockOptions = {
  days?: number;
  speed?: number;
  running?: boolean;
  daysPerSecond?: number;
  speeds?: readonly number[];
};

export class SimulationClock {
  private currentDays: number;
  private currentSpeed: number;
  private isRunning: boolean;
  private readonly daysPerSecond: number;
  private readonly speeds: readonly number[];
  private listeners = new Set<SimulationListener>();

  constructor({
    days = (Date.now() - J2000_MS) / DAY_MS,
    speed = 0.1,
    running = true,
    daysPerSecond = DEFAULT_DAYS_PER_SECOND,
    speeds = SIMULATION_SPEEDS,
  }: SimulationClockOptions = {}) {
    this.currentDays = days;
    this.currentSpeed = speed;
    this.isRunning = running;
    this.daysPerSecond = daysPerSecond;
    this.speeds = speeds.length > 0 ? speeds : SIMULATION_SPEEDS;
  }

  get days() {
    return this.currentDays;
  }

  get speed() {
    return this.currentSpeed;
  }

  get running() {
    return this.isRunning;
  }

  snapshot(): SimulationSnapshot {
    return {
      days: this.currentDays,
      speed: this.currentSpeed,
      running: this.isRunning,
    };
  }

  subscribe(listener: SimulationListener) {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  setDays(days: number) {
    if (days === this.currentDays) return;
    this.currentDays = days;
    this.notify();
  }

  setSpeed(speed: number) {
    if (speed === this.currentSpeed) return;
    this.currentSpeed = speed;
    this.notify();
  }

  setRunning(running: boolean) {
    if (running === this.isRunning) return;
    this.isRunning = running;
    this.notify();
  }

  advance(realSeconds: number) {
    if (!this.isRunning) return;
    this.currentDays +=
      realSeconds * this.daysPerSecond * this.currentSpeed;
    this.notify();
  }

  resetToNow() {
    this.setDays((Date.now() - J2000_MS) / DAY_MS);
  }

  cycleSpeed() {
    const index = this.speeds.indexOf(
      this.currentSpeed as (typeof this.speeds)[number],
    );
    this.setSpeed(this.speeds[(index + 1) % this.speeds.length] ?? 0.1);
  }

  private notify() {
    const snapshot = this.snapshot();
    for (const listener of this.listeners) listener(snapshot);
  }
}
