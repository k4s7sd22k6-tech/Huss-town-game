export type ControlSlotId = 'walkLeft' | 'walkRight' | 'driveLeft' | 'driveRight';

export type WalkControlStyle = 'analog' | 'buttons';
export type DriveControlStyle = 'buttons' | 'split';

export interface ControlOffset {
  x: number;
  y: number;
}

export interface ControlLayoutState {
  offsets: Record<ControlSlotId, ControlOffset>;
  scale: number;
  swapped: boolean;
  walkStyle: WalkControlStyle;
  driveStyle: DriveControlStyle;
  opacity: number;
}

export const LAYOUT_STORAGE_KEY = 'huss_town_hud_layout_v1';

export const DEFAULT_CONTROL_LAYOUT: ControlLayoutState = {
  offsets: {
    walkLeft: { x: 0, y: 0 },
    walkRight: { x: 0, y: 0 },
    driveLeft: { x: 0, y: 0 },
    driveRight: { x: 0, y: 0 },
  },
  scale: 1,
  swapped: false,
  walkStyle: 'analog',
  driveStyle: 'buttons',
  opacity: 1,
};

export function loadControlLayout(): ControlLayoutState {
  if (typeof window === 'undefined') return DEFAULT_CONTROL_LAYOUT;
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTROL_LAYOUT;
    const parsed = JSON.parse(raw) as Partial<ControlLayoutState>;
    const off = parsed.offsets ?? ({} as Partial<Record<ControlSlotId, ControlOffset>>);
    return {
      offsets: {
        walkLeft: off.walkLeft && Number.isFinite(off.walkLeft.x) && Number.isFinite(off.walkLeft.y) ? off.walkLeft : { x: 0, y: 0 },
        walkRight: off.walkRight && Number.isFinite(off.walkRight.x) && Number.isFinite(off.walkRight.y) ? off.walkRight : { x: 0, y: 0 },
        driveLeft: off.driveLeft && Number.isFinite(off.driveLeft.x) && Number.isFinite(off.driveLeft.y) ? off.driveLeft : { x: 0, y: 0 },
        driveRight: off.driveRight && Number.isFinite(off.driveRight.x) && Number.isFinite(off.driveRight.y) ? off.driveRight : { x: 0, y: 0 },
      },
      scale:
        typeof parsed.scale === 'number' && Number.isFinite(parsed.scale)
          ? Math.max(0.75, Math.min(1.25, parsed.scale))
          : 1,
      swapped: Boolean(parsed.swapped),
      walkStyle: parsed.walkStyle === 'buttons' ? 'buttons' : 'analog',
      driveStyle: parsed.driveStyle === 'split' ? 'split' : 'buttons',
      opacity:
        typeof parsed.opacity === 'number' && Number.isFinite(parsed.opacity)
          ? Math.max(0.45, Math.min(1, parsed.opacity))
          : 1,
    };
  } catch {
    return DEFAULT_CONTROL_LAYOUT;
  }
}

export function saveControlLayout(layout: ControlLayoutState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // ignore storage quota errors
  }
}
