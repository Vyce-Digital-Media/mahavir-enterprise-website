#!/usr/bin/env python3
"""Removes the image generator's sparkle mark from the client's 1344x756 section PNGs.

The mark sits at about (1224, 636) on every 1344x756 PNG. It is painted out with
OpenCV inpainting, so the full image can be used instead of cropping the right side
(the crop cut off the products, which sit on the right of these images).

Usage: python3 tools/remove-sparkle.py <folder with the PNGs> <output folder>
Needs: pip install opencv-python-headless numpy
Then run tools/process-client-images.mjs on the output folder.
"""
import glob, os, sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '**', '*.png'), recursive=True)):
    im = cv2.imread(f)
    h, w = im.shape[:2]
    if (w, h) != (1344, 756):
        print(f'skipped  {f} ({w}x{h})')
        continue
    cx, cy, r = 1224, 636, 30
    star = np.array([[cx, cy - r], [cx + 8, cy - 8], [cx + r, cy], [cx + 8, cy + 8],
                     [cx, cy + r], [cx - 8, cy + 8], [cx - r, cy], [cx - 8, cy - 8]], np.int32)
    mask = np.zeros((h, w), np.uint8)
    cv2.fillPoly(mask, [star], 255)
    mask = cv2.dilate(mask, np.ones((7, 7), np.uint8))
    # Keep the sub-folder so two files with the same name (debittered) stay apart.
    dest = os.path.join(out, os.path.relpath(f, src))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    cv2.imwrite(dest, cv2.inpaint(im, mask, 6, cv2.INPAINT_TELEA))
    print(f'cleaned  {dest}')
