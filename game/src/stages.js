// The three stages: farmyard → barn → kitchen. Each has its own palette,
// parallax scenery and a line the HUD shows when you enter it.
import { CONFIG } from './config.js';

export function stageFor(distanceM) {
  const stages = CONFIG.stages;
  for (let i = stages.length - 1; i >= 0; i--) {
    if (distanceM >= stages[i].from) return i;
  }
  return 0;
}

export const STAGE_ART = [
  {
    name: 'Farmyard',
    skyTop: '#ff9d5c', skyMid: '#ffc98a', skyBot: '#ffe3b3',
    sun: '#fff3c4', sunX: 0.78, sunY: 0.2,
    hillFar: '#c98a4a', hillNear: '#a8652f',
    ground: '#b5772a', groundDark: '#8a5a1f',
    accent: '#e8701a',
    props: ['fence', 'pumpkinPatch', 'tree', 'barn'],
  },
  {
    name: 'Barn',
    skyTop: '#7a4a2a', skyMid: '#a8652f', skyBot: '#d89a55',
    sun: '#ffd76b', sunX: 0.2, sunY: 0.24,
    hillFar: '#8a5a2b', hillNear: '#6d4420',
    ground: '#8a5a1f', groundDark: '#5f3d12',
    accent: '#d8a93c',
    props: ['hayStack', 'barrel', 'tree', 'barn'],
  },
  {
    name: 'Kitchen',
    skyTop: '#4a2410', skyMid: '#7a3a1a', skyBot: '#c96f3f',
    sun: '#ffb84d', sunX: 0.5, sunY: 0.16,
    hillFar: '#5f3d12', hillNear: '#4a2c0c',
    ground: '#6d4420', groundDark: '#4a2c0c',
    accent: '#ff8c2e',
    props: ['table', 'pot', 'tree', 'window'],
  },
];

export function stageBanner(stageIndex) {
  return ['FARMYARD — run!', 'THE BARN — knives out!', 'THE KITCHEN — the oven is lit!'][stageIndex];
}
