import type { BodySpec, StarSystemSpec } from '../spec';

export const MOON: BodySpec = {
  id: 'moon',
  basic: {
    type: 'moon',
    nameKey: 'solar.body.moon',
    englishNameKey: 'solar.body.moon.en',
    comment: '月球',
    massKg: 7.342e22,
    luminous: false,
  },
  render: {
    color: 0xbdbab4,
    shape: 'sphere',
    texture: 'moon',
    size: 0.055,
    diameterKm: 3_474,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 269.995, dec: 66.5392 },
  },
  orbit: {
    parentId: 'earth',
    visualRadius: 2.4,
    semiMajorAxisKm: 384400,
    eccentricity: 0.0554,
    epochDays: 0,
    period: 27.322,
    meanAnomalyDeg: 135.27,
    argumentOfPeriapsis: 318.15,
    inclination: 5.16,
    node: 125.08,
    frame: 'ecliptic',
    showOrbit: true,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 3_474, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 384400, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 27.322, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 5.16, suffix: '°', digits: 2 },
    },
    {
      key: 'solar.moon.lock',
      value: { kind: 'key', key: 'solar.moon.locked' },
    },
  ],
  plugins: [
    {
      kind: 'moon_phase',
      phaseKeys: [
        'solar.moonPhase.new',
        'solar.moonPhase.waxingCrescent',
        'solar.moonPhase.firstQuarter',
        'solar.moonPhase.waxingGibbous',
        'solar.moonPhase.full',
        'solar.moonPhase.waningGibbous',
        'solar.moonPhase.lastQuarter',
        'solar.moonPhase.waningCrescent',
      ],
    },
    {
      kind: 'custom',
      id: 'eclipse_tint',
    },
    {
      kind: 'custom',
      id: 'eclipse_view_scale',
    },
  ],
};

export const PHOBOS: BodySpec = {
  id: 'phobos',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.phobos',
    englishNameKey: 'solar.moon.name.phobos.en',
    comment: '火卫一',
    massKg: 1.0659e16,
    luminous: false,
  },
  render: {
    color: 0x8a7f73,
    shape: 'sphere',
    size: 0.025,
    diameterKm: 22.5,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 317.7, dec: 52.9 },
  },
  orbit: {
    parentId: 'mars',
    visualRadius: 1.7,
    semiMajorAxisKm: 9375,
    eccentricity: 0.015,
    epochDays: 0,
    period: 0.3187,
    meanAnomalyDeg: 189.7,
    argumentOfPeriapsis: 216.3,
    inclination: 1.1,
    node: 169.2,
    frame: 'pole',
    framePole: { ra: 317.7, dec: 52.9 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 22.5, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 9375, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 0.3187, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 1.1, suffix: '°', digits: 2 },
    },
  ],
};

export const DEIMOS: BodySpec = {
  id: 'deimos',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.deimos',
    englishNameKey: 'solar.moon.name.deimos.en',
    comment: '火卫二',
    massKg: 1.4762e15,
    luminous: false,
  },
  render: {
    color: 0x9a8f82,
    shape: 'sphere',
    size: 0.022,
    diameterKm: 12.4,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 316.6, dec: 53.5 },
  },
  orbit: {
    parentId: 'mars',
    visualRadius: 2.4,
    semiMajorAxisKm: 23457,
    eccentricity: 0,
    epochDays: 0,
    period: 1.2625,
    meanAnomalyDeg: 205,
    argumentOfPeriapsis: 0,
    inclination: 1.8,
    node: 54.3,
    frame: 'pole',
    framePole: { ra: 316.6, dec: 53.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 12.4, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 23457, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.2625, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 1.8, suffix: '°', digits: 2 },
    },
  ],
};

export const IO: BodySpec = {
  id: 'io',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.io',
    englishNameKey: 'solar.moon.name.io.en',
    comment: '木卫一',
    massKg: 8.931938e22,
    luminous: false,
  },
  render: {
    color: 0xd9c35b,
    shape: 'sphere',
    size: 0.038,
    diameterKm: 3643,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.3,
    semiMajorAxisKm: 421800,
    eccentricity: 0.004,
    epochDays: 0,
    period: 1.76273,
    meanAnomalyDeg: 330.9,
    argumentOfPeriapsis: 49.1,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 3643, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 421800, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.76273, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const EUROPA: BodySpec = {
  id: 'europa',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.europa',
    englishNameKey: 'solar.moon.name.europa.en',
    comment: '木卫二',
    massKg: 4.799844e22,
    luminous: false,
  },
  render: {
    color: 0xd9d7c9,
    shape: 'sphere',
    size: 0.034,
    diameterKm: 3122,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.7,
    semiMajorAxisKm: 671100,
    eccentricity: 0.009,
    epochDays: 0,
    period: 3.52546,
    meanAnomalyDeg: 345.4,
    argumentOfPeriapsis: 45,
    inclination: 0.5,
    node: 184,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 3122, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 671100, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 3.52546, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const GANYMEDE: BodySpec = {
  id: 'ganymede',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.ganymede',
    englishNameKey: 'solar.moon.name.ganymede.en',
    comment: '木卫三',
    massKg: 1.4819e23,
    luminous: false,
  },
  render: {
    color: 0x9b9084,
    shape: 'sphere',
    size: 0.044,
    diameterKm: 5268,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.2, dec: 64.6 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 2.1,
    semiMajorAxisKm: 1070400,
    eccentricity: 0.001,
    epochDays: 0,
    period: 7.15559,
    meanAnomalyDeg: 324.8,
    argumentOfPeriapsis: 198.3,
    inclination: 0.2,
    node: 58.5,
    frame: 'pole',
    framePole: { ra: 268.2, dec: 64.6 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 5268, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 1070400, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 7.15559, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const CALLISTO: BodySpec = {
  id: 'callisto',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.callisto',
    englishNameKey: 'solar.moon.name.callisto.en',
    comment: '木卫四',
    massKg: 1.075938e23,
    luminous: false,
  },
  render: {
    color: 0x6f675f,
    shape: 'sphere',
    size: 0.04,
    diameterKm: 4821,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.7, dec: 64.8 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 2.3,
    semiMajorAxisKm: 1882700,
    eccentricity: 0.007,
    epochDays: 0,
    period: 16.6904,
    meanAnomalyDeg: 87.4,
    argumentOfPeriapsis: 43.8,
    inclination: 0.3,
    node: 309.1,
    frame: 'pole',
    framePole: { ra: 268.7, dec: 64.8 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 4821, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 1882700, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 16.6904, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const ENCELADUS: BodySpec = {
  id: 'enceladus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.enceladus',
    englishNameKey: 'solar.moon.name.enceladus.en',
    comment: '土卫二',
    massKg: 1.08022e20,
    luminous: false,
  },
  render: {
    color: 0xe8ecec,
    shape: 'sphere',
    size: 0.022,
    diameterKm: 504,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.1,
    semiMajorAxisKm: 238400,
    eccentricity: 0.005,
    epochDays: 0,
    period: 1.37022,
    meanAnomalyDeg: 57,
    argumentOfPeriapsis: 119.5,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 504, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 238400, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.37022, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const TETHYS: BodySpec = {
  id: 'tethys',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.tethys',
    englishNameKey: 'solar.moon.name.tethys.en',
    comment: '土卫三',
    massKg: 6.17449e20,
    luminous: false,
  },
  render: {
    color: 0xc9c7c1,
    shape: 'sphere',
    size: 0.028,
    diameterKm: 1062,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.35,
    semiMajorAxisKm: 295000,
    eccentricity: 0.001,
    epochDays: 0,
    period: 1.8878,
    meanAnomalyDeg: 0,
    argumentOfPeriapsis: 335.3,
    inclination: 1.1,
    node: 273,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1062, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 295000, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.8878, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 1.1, suffix: '°', digits: 2 },
    },
  ],
};

export const DIONE: BodySpec = {
  id: 'dione',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.dione',
    englishNameKey: 'solar.moon.name.dione.en',
    comment: '土卫四',
    massKg: 1.095452e21,
    luminous: false,
  },
  render: {
    color: 0xbcb8b0,
    shape: 'sphere',
    size: 0.028,
    diameterKm: 1123,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.55,
    semiMajorAxisKm: 377700,
    eccentricity: 0.002,
    epochDays: 0,
    period: 2.73692,
    meanAnomalyDeg: 212,
    argumentOfPeriapsis: 116,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1123, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 377700, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 2.73692, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const RHEA: BodySpec = {
  id: 'rhea',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.rhea',
    englishNameKey: 'solar.moon.name.rhea.en',
    comment: '土卫五',
    massKg: 2.306518e21,
    luminous: false,
  },
  render: {
    color: 0xb1ada5,
    shape: 'sphere',
    size: 0.032,
    diameterKm: 1527,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.7,
    semiMajorAxisKm: 527200,
    eccentricity: 0.001,
    epochDays: 0,
    period: 4.5175,
    meanAnomalyDeg: 31.5,
    argumentOfPeriapsis: 44.3,
    inclination: 0.3,
    node: 133.7,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1527, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 527200, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 4.5175, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const TITAN: BodySpec = {
  id: 'titan',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.titan',
    englishNameKey: 'solar.moon.name.titan.en',
    comment: '土卫六',
    massKg: 1.3452e23,
    luminous: false,
  },
  render: {
    color: 0xd8a25a,
    shape: 'sphere',
    size: 0.046,
    diameterKm: 5150,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 36.4, dec: 84 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 3.1,
    semiMajorAxisKm: 1221900,
    eccentricity: 0.029,
    epochDays: 0,
    period: 15.9454,
    meanAnomalyDeg: 11.7,
    argumentOfPeriapsis: 78.3,
    inclination: 0.3,
    node: 78.6,
    frame: 'pole',
    framePole: { ra: 36.4, dec: 84 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 5150, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 1221900, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 15.9454, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const MIRANDA: BodySpec = {
  id: 'miranda',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.miranda',
    englishNameKey: 'solar.moon.name.miranda.en',
    comment: '天卫五',
    massKg: 6.59e19,
    luminous: false,
  },
  render: {
    color: 0xa9a7a1,
    shape: 'sphere',
    size: 0.024,
    diameterKm: 471,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 1.8,
    semiMajorAxisKm: 129846,
    eccentricity: 0.001,
    epochDays: 0,
    period: 1.41348,
    meanAnomalyDeg: 73,
    argumentOfPeriapsis: 154.8,
    inclination: 4.4,
    node: 100.9,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 471, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 129846, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.41348, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 4.4, suffix: '°', digits: 2 },
    },
  ],
};

export const ARIEL: BodySpec = {
  id: 'ariel',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.ariel',
    englishNameKey: 'solar.moon.name.ariel.en',
    comment: '天卫一',
    massKg: 1.353e21,
    luminous: false,
  },
  render: {
    color: 0xc1bfb9,
    shape: 'sphere',
    size: 0.028,
    diameterKm: 1158,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 2.0,
    semiMajorAxisKm: 190929,
    eccentricity: 0.001,
    epochDays: 0,
    period: 2.52038,
    meanAnomalyDeg: 193.5,
    argumentOfPeriapsis: 9.6,
    inclination: 0,
    node: 0,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1158, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 190929, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 2.52038, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const TITANIA: BodySpec = {
  id: 'titania',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.titania',
    englishNameKey: 'solar.moon.name.titania.en',
    comment: '天卫三',
    massKg: 3.527e21,
    luminous: false,
  },
  render: {
    color: 0xb1aba3,
    shape: 'sphere',
    size: 0.034,
    diameterKm: 1578,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 2.8,
    semiMajorAxisKm: 436298,
    eccentricity: 0.002,
    epochDays: 0,
    period: 8.70587,
    meanAnomalyDeg: 68.1,
    argumentOfPeriapsis: 184,
    inclination: 0.1,
    node: 29.5,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1578, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 436298, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 8.70587, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const OBERON: BodySpec = {
  id: 'oberon',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.oberon',
    englishNameKey: 'solar.moon.name.oberon.en',
    comment: '天卫四',
    massKg: 3.014e21,
    luminous: false,
  },
  render: {
    color: 0x8d877f,
    shape: 'sphere',
    size: 0.032,
    diameterKm: 1523,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 3.2,
    semiMajorAxisKm: 583511,
    eccentricity: 0.002,
    epochDays: 0,
    period: 13.4632,
    meanAnomalyDeg: 143.6,
    argumentOfPeriapsis: 132.2,
    inclination: 0.1,
    node: 76.8,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1523, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 583511, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 13.4632, unitKey: 'solar.unit.days', digits: 2 },
    },
  ],
};

export const PROTEUS: BodySpec = {
  id: 'proteus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.proteus',
    englishNameKey: 'solar.moon.name.proteus.en',
    comment: '海卫八',
    massKg: 4.4e19,
    luminous: false,
  },
  render: {
    color: 0x7d7b77,
    shape: 'sphere',
    size: 0.024,
    diameterKm: 420,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.8,
    semiMajorAxisKm: 117700,
    eccentricity: 0.001,
    epochDays: 0,
    period: 1.1229,
    meanAnomalyDeg: 297.4,
    argumentOfPeriapsis: 357.2,
    inclination: 0.6,
    node: 355.5,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 420, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 117700, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 1.1229, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 0.6, suffix: '°', digits: 2 },
    },
  ],
};

export const TRITON: BodySpec = {
  id: 'triton',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.triton',
    englishNameKey: 'solar.moon.name.triton.en',
    comment: '海卫一',
    massKg: 2.139e22,
    luminous: false,
  },
  render: {
    color: 0xc9b9b1,
    shape: 'sphere',
    size: 0.04,
    diameterKm: 2707,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 119.36, dec: -43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 2.4,
    semiMajorAxisKm: 354800,
    eccentricity: 0,
    epochDays: 0,
    period: 5.8792,
    meanAnomalyDeg: 63,
    argumentOfPeriapsis: 0,
    inclination: 157.3,
    node: 177.7,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 2707, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 354800, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 5.8792, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 157.3, suffix: '°', digits: 2 },
    },
  ],
};

export const NEREID: BodySpec = {
  id: 'nereid',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.nereid',
    englishNameKey: 'solar.moon.name.nereid.en',
    comment: '海卫二',
    massKg: 3.1e19,
    luminous: false,
  },
  render: {
    color: 0x9b958d,
    shape: 'sphere',
    size: 0.018,
    diameterKm: 340,
  },
  rotation: {
    tidallyLocked: false,
    rotation: { w0: 0, rate: 750 },
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 3.2,
    semiMajorAxisKm: 5513900,
    eccentricity: 0.751,
    epochDays: 7304.5,
    period: 360.133,
    meanAnomalyDeg: 318.5,
    argumentOfPeriapsis: 296.8,
    inclination: 5.1,
    node: 319.5,
    frame: 'ecliptic',
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.moon' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 340, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.distanceFromPlanet',
      value: { kind: 'number', value: 5513900, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.moon.orbit',
      value: { kind: 'number', value: 360.133, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.moon.inclination',
      value: { kind: 'number', value: 5.1, suffix: '°', digits: 2 },
    },
  ],
};

export const MIMAS: BodySpec = {
  id: 'mimas',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.mimas',
    englishNameKey: 'solar.moon.name.mimas.en',
    comment: '土卫一',
    massKg: 3.75e+19,
    luminous: false,
  },
  render: {
    color: 0x9b958d,
    shape: 'sphere',
    size: 0.0184,
    diameterKm: 396,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.85,
    semiMajorAxisKm: 186000,
    eccentricity: 0.02,
    epochDays: 0,
    period: 0.942422,
    meanAnomalyDeg: 275.3,
    argumentOfPeriapsis: 160.4,
    inclination: 1.6,
    node: 66.2,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 396, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 186000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.942422, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 1.6, suffix: '°', digits: 2 } },
  ],
};

export const HYPERION: BodySpec = {
  id: 'hyperion',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.hyperion',
    englishNameKey: 'solar.moon.name.hyperion.en',
    comment: '土卫七',
    massKg: 5.62e+18,
    luminous: false,
  },
  render: {
    color: 0xc6b59f,
    shape: 'sphere',
    size: 0.0170,
    diameterKm: 270,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.2, dec: 83.6 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 3.25,
    semiMajorAxisKm: 1481500,
    eccentricity: 0.105,
    epochDays: 0,
    period: 21.2767,
    meanAnomalyDeg: 122.9,
    argumentOfPeriapsis: 214,
    inclination: 0.6,
    node: 87.1,
    frame: 'pole',
    framePole: { ra: 40.2, dec: 83.6 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 270, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 1481500, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 21.2767, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.6, suffix: '°', digits: 2 } },
  ],
};

export const IAPETUS: BodySpec = {
  id: 'iapetus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.iapetus',
    englishNameKey: 'solar.moon.name.iapetus.en',
    comment: '土卫八',
    massKg: 1.805e+21,
    luminous: false,
  },
  render: {
    color: 0xb8b4a9,
    shape: 'sphere',
    size: 0.0263,
    diameterKm: 1469,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 288.7, dec: 78.9 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 3.65,
    semiMajorAxisKm: 3561700,
    eccentricity: 0.028,
    epochDays: 0,
    period: 79.331,
    meanAnomalyDeg: 74.8,
    argumentOfPeriapsis: 254.5,
    inclination: 7.6,
    node: 86.5,
    frame: 'pole',
    framePole: { ra: 288.7, dec: 78.9 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 1469, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 3561700, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 79.331, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 7.6, suffix: '°', digits: 2 } },
  ],
};

export const UMBRIEL: BodySpec = {
  id: 'umbriel',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.umbriel',
    englishNameKey: 'solar.moon.name.umbriel.en',
    comment: '天卫二',
    massKg: 1.172e+21,
    luminous: false,
  },
  render: {
    color: 0x8d8a86,
    shape: 'sphere',
    size: 0.0245,
    diameterKm: 1169,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 2.2,
    semiMajorAxisKm: 265986,
    eccentricity: 0.004,
    epochDays: 0,
    period: 4.14418,
    meanAnomalyDeg: 253,
    argumentOfPeriapsis: 183.4,
    inclination: 0.1,
    node: 174.8,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 1169, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 265986, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 4.14418, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.1, suffix: '°', digits: 2 } },
  ],
};

export const PUCK: BodySpec = {
  id: 'puck',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.puck',
    englishNameKey: 'solar.moon.name.puck.en',
    comment: '天卫十五',
    massKg: 2.9e+18,
    luminous: false,
  },
  render: {
    color: 0x8f8a80,
    shape: 'sphere',
    size: 0.0154,
    diameterKm: 162,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 77.311, dec: 15.175 },
  },
  orbit: {
    parentId: 'uranus',
    visualRadius: 1.6,
    semiMajorAxisKm: 86004,
    eccentricity: 0,
    epochDays: 0,
    period: 0.761833,
    meanAnomalyDeg: 50.1,
    argumentOfPeriapsis: 0,
    inclination: 0.3,
    node: 216.1,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 162, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 86004, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.761833, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.3, suffix: '°', digits: 2 } },
  ],
};

export const METIS: BodySpec = {
  id: 'metis',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.metis',
    englishNameKey: 'solar.moon.name.metis.en',
    comment: '木卫十六',
    massKg: 3.6e+16,
    luminous: false,
  },
  render: {
    color: 0x8e8579,
    shape: 'sphere',
    size: 0.0128,
    diameterKm: 43,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.05,
    semiMajorAxisKm: 128000,
    eccentricity: 0,
    epochDays: 0,
    period: 0.294779,
    meanAnomalyDeg: 166,
    argumentOfPeriapsis: 0,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 43, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 128000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.294779, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const ADRASTEA: BodySpec = {
  id: 'adrastea',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.adrastea',
    englishNameKey: 'solar.moon.name.adrastea.en',
    comment: '木卫十五',
    massKg: 2e+15,
    luminous: false,
  },
  render: {
    color: 0x8a837a,
    shape: 'sphere',
    size: 0.0117,
    diameterKm: 16.4,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.08,
    semiMajorAxisKm: 129000,
    eccentricity: 0,
    epochDays: 0,
    period: 0.29826,
    meanAnomalyDeg: 214.5,
    argumentOfPeriapsis: 0,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 16.4, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 129000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.29826, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const AMALTHEA: BodySpec = {
  id: 'amalthea',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.amalthea',
    englishNameKey: 'solar.moon.name.amalthea.en',
    comment: '木卫五',
    massKg: 2.08e+18,
    luminous: false,
  },
  render: {
    color: 0x9d7b67,
    shape: 'sphere',
    size: 0.0155,
    diameterKm: 167,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.12,
    semiMajorAxisKm: 181400,
    eccentricity: 0.003,
    epochDays: 0,
    period: 0.499918,
    meanAnomalyDeg: 310.6,
    argumentOfPeriapsis: 180.1,
    inclination: 0.4,
    node: 282.9,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 167, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 181400, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.499918, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.4, suffix: '°', digits: 2 } },
  ],
};

export const THEBE: BodySpec = {
  id: 'thebe',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.thebe',
    englishNameKey: 'solar.moon.name.thebe.en',
    comment: '木卫十四',
    massKg: 4.3e+17,
    luminous: false,
  },
  render: {
    color: 0x8b7d6f,
    shape: 'sphere',
    size: 0.0146,
    diameterKm: 116,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 268.1, dec: 64.5 },
  },
  orbit: {
    parentId: 'jupiter',
    visualRadius: 1.16,
    semiMajorAxisKm: 221900,
    eccentricity: 0.018,
    epochDays: 0,
    period: 0.676105,
    meanAnomalyDeg: 182.1,
    argumentOfPeriapsis: 26.6,
    inclination: 1.1,
    node: 340.4,
    frame: 'pole',
    framePole: { ra: 268.1, dec: 64.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 116, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 221900, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.676105, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 1.1, suffix: '°', digits: 2 } },
  ],
};

export const PAN: BodySpec = {
  id: 'pan',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.pan',
    englishNameKey: 'solar.moon.name.pan.en',
    comment: '土卫十八',
    massKg: 4.95e+15,
    luminous: false,
  },
  render: {
    color: 0xa7a29a,
    shape: 'sphere',
    size: 0.0122,
    diameterKm: 28,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.55,
    semiMajorAxisKm: 133600,
    eccentricity: 0,
    epochDays: 0,
    period: 0.575051,
    meanAnomalyDeg: 146.6,
    argumentOfPeriapsis: 0,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 28, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 133600, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.575051, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const DAPHNIS: BodySpec = {
  id: 'daphnis',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.daphnis',
    englishNameKey: 'solar.moon.name.daphnis.en',
    comment: '土卫三十五',
    massKg: 7.7e+13,
    luminous: false,
  },
  render: {
    color: 0xa39e95,
    shape: 'sphere',
    size: 0.0112,
    diameterKm: 8,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.57,
    semiMajorAxisKm: 136500,
    eccentricity: 0,
    epochDays: 0,
    period: 0.59408,
    meanAnomalyDeg: 153.6,
    argumentOfPeriapsis: 0,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 8, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 136500, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.59408, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const ATLAS: BodySpec = {
  id: 'atlas',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.atlas',
    englishNameKey: 'solar.moon.name.atlas.en',
    comment: '土卫十五',
    massKg: 6.6e+15,
    luminous: false,
  },
  render: {
    color: 0xaaa49b,
    shape: 'sphere',
    size: 0.0123,
    diameterKm: 30,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.6,
    semiMajorAxisKm: 137700,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.604602,
    meanAnomalyDeg: 289.1,
    argumentOfPeriapsis: 82.3,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 30, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 137700, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.604602, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const PROMETHEUS: BodySpec = {
  id: 'prometheus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.prometheus',
    englishNameKey: 'solar.moon.name.prometheus.en',
    comment: '土卫十六',
    massKg: 1.6e+17,
    luminous: false,
  },
  render: {
    color: 0x9c978e,
    shape: 'sphere',
    size: 0.0139,
    diameterKm: 86,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.63,
    semiMajorAxisKm: 139400,
    eccentricity: 0.002,
    epochDays: 0,
    period: 0.615878,
    meanAnomalyDeg: 135.4,
    argumentOfPeriapsis: 341.9,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 86, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 139400, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.615878, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const PANDORA: BodySpec = {
  id: 'pandora',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.pandora',
    englishNameKey: 'solar.moon.name.pandora.en',
    comment: '土卫十七',
    massKg: 1.4e+17,
    luminous: false,
  },
  render: {
    color: 0xa29c93,
    shape: 'sphere',
    size: 0.0138,
    diameterKm: 81,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.66,
    semiMajorAxisKm: 141700,
    eccentricity: 0.004,
    epochDays: 0,
    period: 0.631369,
    meanAnomalyDeg: 123.9,
    argumentOfPeriapsis: 217.9,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 81, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 141700, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.631369, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const EPIMETHEUS: BodySpec = {
  id: 'epimetheus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.epimetheus',
    englishNameKey: 'solar.moon.name.epimetheus.en',
    comment: '土卫十一',
    massKg: 5.3e+17,
    luminous: false,
  },
  render: {
    color: 0x9f9a90,
    shape: 'sphere',
    size: 0.0146,
    diameterKm: 116,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.7,
    semiMajorAxisKm: 151400,
    eccentricity: 0.02,
    epochDays: 0,
    period: 0.697012,
    meanAnomalyDeg: 197.2,
    argumentOfPeriapsis: 96.3,
    inclination: 0.3,
    node: 189.8,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 116, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 151400, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.697012, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.3, suffix: '°', digits: 2 } },
  ],
};

export const JANUS: BodySpec = {
  id: 'janus',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.janus',
    englishNameKey: 'solar.moon.name.janus.en',
    comment: '土卫十',
    massKg: 1.9e+18,
    luminous: false,
  },
  render: {
    color: 0xa7a096,
    shape: 'sphere',
    size: 0.0157,
    diameterKm: 179,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.72,
    semiMajorAxisKm: 151500,
    eccentricity: 0.007,
    epochDays: 0,
    period: 0.697353,
    meanAnomalyDeg: 111.7,
    argumentOfPeriapsis: 11.1,
    inclination: 0.2,
    node: 159.9,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 179, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 151500, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.697353, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const AEGAEON: BodySpec = {
  id: 'aegaeon',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.aegaeon',
    englishNameKey: 'solar.moon.name.aegaeon.en',
    comment: '土卫五十三',
    luminous: false,
  },
  render: {
    color: 0x9a958d,
    shape: 'sphere',
    size: 0.0104,
    diameterKm: 0.66,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.75,
    semiMajorAxisKm: 167500,
    eccentricity: 0,
    epochDays: 0,
    period: 0.808115,
    meanAnomalyDeg: 4.4,
    argumentOfPeriapsis: 0,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 0.66, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 167500, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.808115, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const METHONE: BodySpec = {
  id: 'methone',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.methone',
    englishNameKey: 'solar.moon.name.methone.en',
    comment: '土卫三十二',
    luminous: false,
  },
  render: {
    color: 0x9d998f,
    shape: 'sphere',
    size: 0.0107,
    diameterKm: 3,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.92,
    semiMajorAxisKm: 194700,
    eccentricity: 0.002,
    epochDays: 0,
    period: 1.00955,
    meanAnomalyDeg: 0,
    argumentOfPeriapsis: 315.5,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 3, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 194700, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 1.00955, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const ANTHE: BodySpec = {
  id: 'anthe',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.anthe',
    englishNameKey: 'solar.moon.name.anthe.en',
    comment: '土卫四十九',
    luminous: false,
  },
  render: {
    color: 0x9c978d,
    shape: 'sphere',
    size: 0.0106,
    diameterKm: 2,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.95,
    semiMajorAxisKm: 198100,
    eccentricity: 0.002,
    epochDays: 0,
    period: 1.0389,
    meanAnomalyDeg: 351.4,
    argumentOfPeriapsis: 293.4,
    inclination: 0,
    node: 0,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 2, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 198100, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 1.0389, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const PALLENE: BodySpec = {
  id: 'pallene',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.pallene',
    englishNameKey: 'solar.moon.name.pallene.en',
    comment: '土卫三十三',
    luminous: false,
  },
  render: {
    color: 0xa19c92,
    shape: 'sphere',
    size: 0.0109,
    diameterKm: 5,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 1.98,
    semiMajorAxisKm: 212300,
    eccentricity: 0.004,
    epochDays: 0,
    period: 1.15606,
    meanAnomalyDeg: 2,
    argumentOfPeriapsis: 194.9,
    inclination: 0.2,
    node: 304.3,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 5, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 212300, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 1.15606, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const TELESTO: BodySpec = {
  id: 'telesto',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.telesto',
    englishNameKey: 'solar.moon.name.telesto.en',
    comment: '土卫十三',
    massKg: 4e+15,
    luminous: false,
  },
  render: {
    color: 0xa8a39a,
    shape: 'sphere',
    size: 0.0121,
    diameterKm: 24,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.38,
    semiMajorAxisKm: 295000,
    eccentricity: 0.001,
    epochDays: 0,
    period: 1.8878,
    meanAnomalyDeg: 360,
    argumentOfPeriapsis: 66.2,
    inclination: 1.2,
    node: 242.1,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 24, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 295000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 1.8878, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 1.2, suffix: '°', digits: 2 } },
  ],
};

export const CALYPSO: BodySpec = {
  id: 'calypso',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.calypso',
    englishNameKey: 'solar.moon.name.calypso.en',
    comment: '土卫十四',
    massKg: 2.5e+15,
    luminous: false,
  },
  render: {
    color: 0x9e998f,
    shape: 'sphere',
    size: 0.0119,
    diameterKm: 21,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.4,
    semiMajorAxisKm: 295000,
    eccentricity: 0.001,
    epochDays: 0,
    period: 1.8878,
    meanAnomalyDeg: 0,
    argumentOfPeriapsis: 221.6,
    inclination: 1.5,
    node: 326.6,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 21, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 295000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 1.8878, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 1.5, suffix: '°', digits: 2 } },
  ],
};

export const HELENE: BodySpec = {
  id: 'helene',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.helene',
    englishNameKey: 'solar.moon.name.helene.en',
    comment: '土卫十二',
    massKg: 7e+15,
    luminous: false,
  },
  render: {
    color: 0xaaa59b,
    shape: 'sphere',
    size: 0.0125,
    diameterKm: 36,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.58,
    semiMajorAxisKm: 377600,
    eccentricity: 0.007,
    epochDays: 0,
    period: 2.73692,
    meanAnomalyDeg: -64.5,
    argumentOfPeriapsis: 194.3,
    inclination: 0.2,
    node: 260.8,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 36, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 377600, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 2.73692, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const POLYDEUCES: BodySpec = {
  id: 'polydeuces',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.polydeuces',
    englishNameKey: 'solar.moon.name.polydeuces.en',
    comment: '土卫三十四',
    luminous: false,
  },
  render: {
    color: 0x9f9a90,
    shape: 'sphere',
    size: 0.0107,
    diameterKm: 3,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 40.6, dec: 83.5 },
  },
  orbit: {
    parentId: 'saturn',
    visualRadius: 2.62,
    semiMajorAxisKm: 377600,
    eccentricity: 0.019,
    epochDays: 0,
    period: 2.73692,
    meanAnomalyDeg: 359,
    argumentOfPeriapsis: 94.1,
    inclination: 0.2,
    node: 167.5,
    frame: 'pole',
    framePole: { ra: 40.6, dec: 83.5 },
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 3, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 377600, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 2.73692, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const NAIAD: BodySpec = {
  id: 'naiad',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.naiad',
    englishNameKey: 'solar.moon.name.naiad.en',
    comment: '海卫三',
    massKg: 1.9e+17,
    luminous: false,
  },
  render: {
    color: 0x8f8d88,
    shape: 'sphere',
    size: 0.0133,
    diameterKm: 60,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.3,
    semiMajorAxisKm: 48300,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.2951,
    meanAnomalyDeg: 6.1,
    argumentOfPeriapsis: 144.5,
    inclination: 4.7,
    node: 38.7,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 60, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 48300, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.2951, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 4.7, suffix: '°', digits: 2 } },
  ],
};

export const THALASSA: BodySpec = {
  id: 'thalassa',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.thalassa',
    englishNameKey: 'solar.moon.name.thalassa.en',
    comment: '海卫四',
    massKg: 3.5e+17,
    luminous: false,
  },
  render: {
    color: 0x96928c,
    shape: 'sphere',
    size: 0.0138,
    diameterKm: 82,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.34,
    semiMajorAxisKm: 50100,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.3118,
    meanAnomalyDeg: 3,
    argumentOfPeriapsis: 223.6,
    inclination: 0.2,
    node: 124.7,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 82, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 50100, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.3118, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const DESPINA: BodySpec = {
  id: 'despina',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.despina',
    englishNameKey: 'solar.moon.name.despina.en',
    comment: '海卫五',
    massKg: 2.1e+18,
    luminous: false,
  },
  render: {
    color: 0x938f89,
    shape: 'sphere',
    size: 0.0152,
    diameterKm: 150,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.38,
    semiMajorAxisKm: 52600,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.3347,
    meanAnomalyDeg: 354.1,
    argumentOfPeriapsis: 182.1,
    inclination: 0,
    node: 0,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 150, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 52600, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.3347, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const GALATEA: BodySpec = {
  id: 'galatea',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.galatea',
    englishNameKey: 'solar.moon.name.galatea.en',
    comment: '海卫六',
    massKg: 3.75e+18,
    luminous: false,
  },
  render: {
    color: 0x9a968f,
    shape: 'sphere',
    size: 0.0156,
    diameterKm: 174,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.45,
    semiMajorAxisKm: 62000,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.4292,
    meanAnomalyDeg: 12,
    argumentOfPeriapsis: 113.9,
    inclination: 0,
    node: 0,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 174, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 62000, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.4292, unitKey: 'solar.unit.days', digits: 2 } },
  ],
};

export const LARISSA: BodySpec = {
  id: 'larissa',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.larissa',
    englishNameKey: 'solar.moon.name.larissa.en',
    comment: '海卫七',
    massKg: 4.2e+18,
    luminous: false,
  },
  render: {
    color: 0x918d87,
    shape: 'sphere',
    size: 0.0159,
    diameterKm: 194,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.55,
    semiMajorAxisKm: 73600,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.5549,
    meanAnomalyDeg: 215.1,
    argumentOfPeriapsis: 222,
    inclination: 0.2,
    node: 317.4,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 194, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 73600, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.5549, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.2, suffix: '°', digits: 2 } },
  ],
};

export const HIPPOCAMP: BodySpec = {
  id: 'hippocamp',
  basic: {
    type: 'moon',
    nameKey: 'solar.moon.name.hippocamp',
    englishNameKey: 'solar.moon.name.hippocamp.en',
    comment: '海卫十四',
    massKg: 1e+16,
    luminous: false,
  },
  render: {
    color: 0x8e8a84,
    shape: 'sphere',
    size: 0.0125,
    diameterKm: 34,
  },
  rotation: {
    tidallyLocked: true,
    pole: { ra: 299.36, dec: 43.46 },
  },
  orbit: {
    parentId: 'neptune',
    visualRadius: 1.65,
    semiMajorAxisKm: 105300,
    eccentricity: 0.001,
    epochDays: 0,
    period: 0.9507,
    meanAnomalyDeg: 322.3,
    argumentOfPeriapsis: 323.3,
    inclination: 0.3,
    node: 4,
  },
  infos: [
    { key: 'solar.info.type', value: { kind: 'key', key: 'solar.type.moon' } },
    { key: 'solar.info.diameter', value: { kind: 'number', value: 34, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.distanceFromPlanet', value: { kind: 'number', value: 105300, unitKey: 'solar.unit.km', digits: 2 } },
    { key: 'solar.moon.orbit', value: { kind: 'number', value: 0.9507, unitKey: 'solar.unit.days', digits: 2 } },
    { key: 'solar.moon.inclination', value: { kind: 'number', value: 0.3, suffix: '°', digits: 2 } },
  ],
};

export const EARTH: BodySpec = {
  id: 'earth',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.earth',
    englishNameKey: 'solar.planet.earth.en',
    comment: '地球',
    massKg: 5.97237e24,
    luminous: false,
  },
  render: {
    color: 0x3f7fd4,
    shape: 'sphere',
    texture: 'earth',
    radiusEarth: 1,
    diameterKm: 12742,
    roughness: 0.68,
    atmosphere: { color: 0x6fb6ff, opacity: 0.12, scale: 1.04 },
  },
  rotation: {
    pole: { ra: 0, dec: 90 },
    rotation: { w0: 190.147, rate: 360.9856235 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [1.00000261, 0.00000562],
      e: [0.01671123, -0.00004392],
      i: [-0.00001531, -0.01294668],
      L: [100.46457166, 35999.37244981],
      varpi: [102.93768193, 0.32327364],
      node: [0, 0],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.terrestrial' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 12742, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 1, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 1, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 23.9, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 1, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.none' },
    },
  ],
};

export const MERCURY: BodySpec = {
  id: 'mercury',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.mercury',
    englishNameKey: 'solar.planet.mercury.en',
    comment: '水星',
    massKg: 3.3011e23,
    luminous: false,
  },
  render: {
    color: 0x9a9187,
    shape: 'sphere',
    texture: 'mercury',
    radiusEarth: 0.383,
    diameterKm: 4879,
  },
  rotation: {
    pole: { ra: 281.0103, dec: 61.4155 },
    rotation: { w0: 329.5988, rate: 6.1385108 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [0.38709927, 0.00000037],
      e: [0.20563593, 0.00001906],
      i: [7.00497902, -0.00594749],
      L: [252.2503235, 149472.67411175],
      varpi: [77.45779628, 0.16047689],
      node: [48.33076593, -0.12534081],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.terrestrial' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 4879, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 0.39, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 0.24, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 58.6, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 0, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.none' },
    },
  ],
};

export const VENUS: BodySpec = {
  id: 'venus',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.venus',
    englishNameKey: 'solar.planet.venus.en',
    comment: '金星',
    massKg: 4.8675e24,
    luminous: false,
  },
  render: {
    color: 0xe4cf9a,
    shape: 'sphere',
    texture: 'venus',
    radiusEarth: 0.949,
    diameterKm: 12104,
  },
  rotation: {
    pole: { ra: 272.76, dec: 67.16 },
    rotation: { w0: 160.2, rate: -1.4813688 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [0.72333566, 0.0000039],
      e: [0.00677672, -0.00004107],
      i: [3.39467605, -0.0007889],
      L: [181.9790995, 58517.81538729],
      varpi: [131.60246718, 0.00268329],
      node: [76.67984255, -0.27769418],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.terrestrial' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 12104, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 0.72, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 0.62, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 243, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 0, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.none' },
    },
  ],
};

export const MARS: BodySpec = {
  id: 'mars',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.mars',
    englishNameKey: 'solar.planet.mars.en',
    comment: '火星',
    massKg: 6.4171e23,
    luminous: false,
  },
  render: {
    color: 0xc05a33,
    shape: 'sphere',
    texture: 'mars',
    radiusEarth: 0.532,
    diameterKm: 6779,
  },
  rotation: {
    pole: { ra: 317.68143, dec: 52.8865 },
    rotation: { w0: 176.63, rate: 350.89198226 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [1.52371034, 0.00001847],
      e: [0.0933941, 0.00007882],
      i: [1.84969142, -0.00813131],
      L: [-4.55343205, 19140.30268499],
      varpi: [-23.94362959, 0.44441088],
      node: [49.55953891, -0.29257343],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.terrestrial' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 6779, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 1.52, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 1.88, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 24.6, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 2, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.none' },
    },
  ],
};

export const JUPITER: BodySpec = {
  id: 'jupiter',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.jupiter',
    englishNameKey: 'solar.planet.jupiter.en',
    comment: '木星',
    massKg: 1.8982e27,
    luminous: false,
  },
  render: {
    color: 0xd7b68b,
    shape: 'sphere',
    texture: 'jupiter',
    radiusEarth: 11.21,
    diameterKm: 139820,
    ring: {
      inner: 1.08,
      outer: 1.24,
      opacity: 0.16,
      color: 0xb09a80,
    },
  },
  rotation: {
    pole: { ra: 268.056595, dec: 64.495303 },
    rotation: { w0: 284.95, rate: 870.536 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [5.202887, -0.00011607],
      e: [0.04838624, -0.00013253],
      i: [1.30439695, -0.00183714],
      L: [34.39644051, 3034.74612775],
      varpi: [14.72847983, 0.21252668],
      node: [100.47390909, 0.20469106],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.gas' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 139820, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 5.2, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 11.86, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 9.9, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 95, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.jupiter' },
    },
  ],
};

export const SATURN: BodySpec = {
  id: 'saturn',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.saturn',
    englishNameKey: 'solar.planet.saturn.en',
    comment: '土星',
    massKg: 5.6834e26,
    luminous: false,
  },
  render: {
    color: 0xe1d0a0,
    shape: 'sphere',
    texture: 'saturn',
    radiusEarth: 9.45,
    diameterKm: 116460,
    ring: {
      inner: 1.3,
      outer: 1.9,
      opacity: 0.92,
      color: 0xffffff,
      texture: true,
    },
  },
  rotation: {
    pole: { ra: 40.589, dec: 83.537 },
    rotation: { w0: 38.9, rate: 810.7939024 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [9.53667594, -0.0012506],
      e: [0.05386179, -0.00050991],
      i: [2.48599187, 0.00193609],
      L: [49.95424423, 1222.49362201],
      varpi: [92.59887831, -0.41897216],
      node: [113.66242448, -0.28867794],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.gas' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 116460, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 9.54, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 29.46, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 10.7, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 274, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.saturn' },
    },
  ],
};

export const URANUS: BodySpec = {
  id: 'uranus',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.uranus',
    englishNameKey: 'solar.planet.uranus.en',
    comment: '天王星',
    massKg: 8.681e25,
    luminous: false,
  },
  render: {
    color: 0x9fe4e7,
    shape: 'sphere',
    texture: 'uranus',
    radiusEarth: 4.01,
    diameterKm: 50724,
    ring: {
      inner: 1.08,
      outer: 1.65,
      opacity: 0.14,
      color: 0xaad0d4,
    },
  },
  rotation: {
    pole: { ra: 257.311, dec: -15.175 },
    rotation: { w0: 203.81, rate: -501.1600928 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [19.18916464, -0.00196176],
      e: [0.04725744, -0.00004397],
      i: [0.77263783, -0.00242939],
      L: [313.23810451, 428.48202785],
      varpi: [170.9542763, 0.40805281],
      node: [74.01692503, 0.04240589],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.ice' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 50724, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 19.19, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 84.01, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 17.2, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 28, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.uranus' },
    },
  ],
};

export const NEPTUNE: BodySpec = {
  id: 'neptune',
  basic: {
    type: 'planet',
    nameKey: 'solar.planet.neptune',
    englishNameKey: 'solar.planet.neptune.en',
    comment: '海王星',
    massKg: 1.02413e26,
    luminous: false,
  },
  render: {
    color: 0x3d5fc4,
    shape: 'sphere',
    texture: 'neptune',
    radiusEarth: 3.88,
    diameterKm: 49244,
    ring: {
      inner: 1.1,
      outer: 1.6,
      opacity: 0.12,
      color: 0x7f9ac9,
    },
  },
  rotation: {
    pole: { ra: 299.36, dec: 43.46 },
    rotation: { w0: 253.18, rate: 536.3128492 },
  },
  orbit: {
    parentId: 'sun',
    elements: {
      a: [30.06992276, 0.00026291],
      e: [0.00859048, 0.00005105],
      i: [1.77004347, 0.00035372],
      L: [-55.12002969, 218.45945325],
      varpi: [44.96476227, -0.32241464],
      node: [131.78422574, -0.00508664],
    },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.ice' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 49244, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'number', value: 30.07, unitKey: 'solar.unit.au', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 164.8, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 16.1, unitKey: 'solar.unit.hours', digits: 2 },
    },
    {
      key: 'solar.info.moons',
      value: { kind: 'number', value: 16, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.neptune' },
    },
  ],
};

export const PLANETS: readonly BodySpec[] = [
  MERCURY,
  VENUS,
  EARTH,
  MARS,
  JUPITER,
  SATURN,
  URANUS,
  NEPTUNE,
];

export const SUN: BodySpec = {
  id: 'sun',
  basic: {
    type: 'star',
    nameKey: 'solar.body.sun',
    englishNameKey: 'solar.body.sun.en',
    comment: '太阳',
    massKg: 1.98847e30,
    luminous: true,
  },
  render: {
    color: 0xffd9a0,
    shape: 'sphere',
    texture: 'sun',
    size: 0.32,
    diameterKm: 1_391_400,
  },
  rotation: {
    pole: { ra: 286.13, dec: 63.87 },
    rotation: { w0: 84.176, rate: 14.1844 },
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.star' },
    },
    {
      key: 'solar.info.diameter',
      value: { kind: 'number', value: 1_391_400, unitKey: 'solar.unit.km', digits: 2 },
    },
    {
      key: 'solar.info.rotation',
      value: { kind: 'number', value: 25.4, unitKey: 'solar.unit.days', digits: 2 },
    },
    {
      key: 'solar.info.planets',
      value: { kind: 'number', value: PLANETS.length, digits: 0 },
    },
    {
      key: 'solar.info.rings',
      value: { kind: 'key', key: 'solar.rings.none' },
    },
  ],
};

export const BELT: BodySpec = {
  id: 'belt',
  basic: {
    type: 'belt',
    nameKey: 'solar.body.belt',
    englishNameKey: 'solar.body.belt.en',
    comment: '小行星带',
    massKg: 2.39e21,
    luminous: false,
  },
  render: {
    color: 0xb9a88d,
    shape: 'sphere',
    belt: {
      inner: 2.06,
      outer: 3.2,
      thickness: 0.12,
      particleSize: 0.032,
      opacity: 0.85,
      count: 900,
    },
  },
  rotation: {},
  orbit: {
    parentId: SUN.id,
    period: 4.6 * 365.25,
  },
  infos: [
    {
      key: 'solar.info.type',
      value: { kind: 'key', key: 'solar.type.belt' },
    },
    {
      key: 'solar.info.distance',
      value: { kind: 'range', min: 2.06, max: 3.2, unitKey: 'solar.unit.auRange', digits: 2 },
    },
    {
      key: 'solar.info.period',
      value: { kind: 'number', value: 4.6, unitKey: 'solar.unit.years', digits: 2 },
    },
    {
      key: 'solar.info.objects',
      value: { kind: 'key', key: 'solar.value.millionPlus' },
    },
  ],
};

export const SOLAR_BODIES: readonly BodySpec[] = [
  SUN,
  ...PLANETS,
  BELT,
  MOON,
  PHOBOS,
  DEIMOS,
  IO,
  EUROPA,
  GANYMEDE,
  CALLISTO,
  ENCELADUS,
  TETHYS,
  DIONE,
  RHEA,
  TITAN,
  MIRANDA,
  ARIEL,
  TITANIA,
  OBERON,
  PROTEUS,
  TRITON,
  NEREID,
  MIMAS,
  HYPERION,
  IAPETUS,
  UMBRIEL,
  PUCK,
  METIS,
  ADRASTEA,
  AMALTHEA,
  THEBE,
  PAN,
  DAPHNIS,
  ATLAS,
  PROMETHEUS,
  PANDORA,
  EPIMETHEUS,
  JANUS,
  AEGAEON,
  METHONE,
  ANTHE,
  PALLENE,
  TELESTO,
  CALYPSO,
  HELENE,
  POLYDEUCES,
  NAIAD,
  THALASSA,
  DESPINA,
  GALATEA,
  LARISSA,
  HIPPOCAMP,
];

export const SOLAR_SYSTEM: StarSystemSpec = {
  id: 'solar',
  comment: '太阳系',
  defaultFocusId: SUN.id,
  view: {
    cameraPosition: { x: 0, y: 6.6, z: 15.6 },
    cameraTarget: { x: 0, y: 0, z: 0 },
  },

  bodies: SOLAR_BODIES,
};
