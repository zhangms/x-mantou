import type { MessageKey } from '../i18n';
import type { Elements } from '../spec';
import { CENTURY_DAYS } from '../constants';
import { positionAt } from '../orbital';

export const TERM_KEYS: readonly MessageKey[] = [
  'solar.term.chunfen',
  'solar.term.qingming',
  'solar.term.guyu',
  'solar.term.lixia',
  'solar.term.xiaoman',
  'solar.term.mangzhong',
  'solar.term.xiazhi',
  'solar.term.xiaoshu',
  'solar.term.dashu',
  'solar.term.liqiu',
  'solar.term.chushu',
  'solar.term.bailu',
  'solar.term.qiufen',
  'solar.term.hanlu',
  'solar.term.shuangjiang',
  'solar.term.lidong',
  'solar.term.xiaoxue',
  'solar.term.daxue',
  'solar.term.dongzhi',
  'solar.term.xiaohan',
  'solar.term.dahan',
  'solar.term.lichun',
  'solar.term.yushui',
  'solar.term.jingzhe',
];

export function polarPoint(radius: number, degrees: number) {
  const angle = ((-degrees - 90) * Math.PI) / 180;
  return {
    x: 36 + Math.cos(angle) * radius,
    y: 36 + Math.sin(angle) * radius,
  };
}

export function termSector(
  start: number,
  end: number,
  inner: number,
  outer: number,
) {
  const outerStart = polarPoint(outer, start);
  const outerEnd = polarPoint(outer, end);
  const innerEnd = polarPoint(inner, end);
  const innerStart = polarPoint(inner, start);
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outer} ${outer} 0 0 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${inner} ${inner} 0 0 1 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');
}

function sunLongitudeAtDay(
  earthElements: Elements,
  startCenturies: number,
  days: number,
) {
  const position = positionAt(
    earthElements,
    startCenturies + days / CENTURY_DAYS,
  );
  return (
    (Math.atan2(position.y, position.x) * 180) / Math.PI +
    180 +
    360
  ) % 360;
}

function angularDistance(longitude: number, target: number) {
  return Math.abs(((longitude - target + 540) % 360) - 180);
}

export function findTermDay(
  earthElements: Elements,
  startCenturies: number,
  simulatedDays: number,
  index: number,
) {
  const target = index * 15;
  let seed = simulatedDays;
  for (let distance = 0; distance <= 190; distance += 1) {
    const candidates =
      distance === 0
        ? [simulatedDays]
        : [simulatedDays - distance, simulatedDays + distance];
    const found = candidates.find(
      (day) =>
        angularDistance(
          sunLongitudeAtDay(earthElements, startCenturies, day),
          target,
        ) < 1.5,
    );
    if (found !== undefined) {
      seed = found;
      break;
    }
  }
  let bestDay = seed;
  let bestDistance = angularDistance(
    sunLongitudeAtDay(earthElements, startCenturies, seed),
    target,
  );
  for (let step = -48; step <= 48; step += 1) {
    const day = seed + step / 48;
    const delta = angularDistance(
      sunLongitudeAtDay(earthElements, startCenturies, day),
      target,
    );
    if (delta < bestDistance) {
      bestDistance = delta;
      bestDay = day;
    }
  }
  return bestDay;
}

export function sunLongitudeAtDays(
  earthElements: Elements,
  days: number,
) {
  return sunLongitudeAtDay(earthElements, 0, days);
}
