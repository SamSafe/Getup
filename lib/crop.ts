// A crop as fractions of the photo, so it doesn't depend on how large the photo is drawn.
export type Crop = {left: number; top: number; right: number; bottom: number};
export type Corner = {x: 'left' | 'right'; y: 'top' | 'bottom'};
export const fullPhoto: Crop = {left: 0, top: 0, right: 1, bottom: 1};
const smallest = 0.2;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function dragCorner(crop: Crop, corner: Corner, dx: number, dy: number): Crop {
  const next = {...crop};
  next[corner.x] = corner.x === 'left' ? clamp(crop.left + dx, 0, crop.right - smallest)
    : clamp(crop.right + dx, crop.left + smallest, 1);
  next[corner.y] = corner.y === 'top' ? clamp(crop.top + dy, 0, crop.bottom - smallest)
    : clamp(crop.bottom + dy, crop.top + smallest, 1);
  return next;
}

export function cropPixels(crop: Crop, width: number, height: number) {
  const originX = Math.round(crop.left * width);
  const originY = Math.round(crop.top * height);
  return {originX, originY, width: Math.round(crop.right * width) - originX,
    height: Math.round(crop.bottom * height) - originY};
}
