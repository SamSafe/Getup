import test from 'node:test';
import assert from 'node:assert/strict';
import { cropPixels, dragCorner, fullPhoto } from '../lib/crop.ts';

test('crop corners stay inside the photo and never cross', () => {
  const corner = {x:'left', y:'top'};
  assert.deepEqual(dragCorner(fullPhoto, corner, -1, 0.25), {left:0, top:0.25, right:1, bottom:1});
  const small = dragCorner(fullPhoto, corner, 5, 5);
  assert.deepEqual([small.left, small.top], [0.8, 0.8]);
  assert.deepEqual(cropPixels({left:0.1, top:0.25, right:0.6, bottom:1}, 1000, 400),
    {originX:100, originY:100, width:500, height:300});
});
