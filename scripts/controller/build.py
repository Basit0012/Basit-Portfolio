"""
Makes the controller on the Games page from nothing:

    python scripts/controller/build.py

It needs Python with numpy, scipy, matplotlib and Pillow, plus Blender (set BLENDER to its path if it isn't on your PATH).
The steps: shapes.py describes every part as a formula, this file turns them into meshes, thin.mjs keeps only the
triangles you would notice, bake.py works out the shadows and the light bar's glow in Blender, and pack.mjs writes the model.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

import shapes

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / 'public' / 'media' / '3d'


def shape(job):
    """One part, from its formula to a fine mesh."""
    name, work = job
    field, low, high, step = shapes.PARTS[name]
    points, quads = shapes.mesh(field, low, high, step)
    points.astype('<f4').tofile(f'{work}/{name}.points')
    shapes.grad(field, points, .08)[0].astype('<f4').tofile(f'{work}/{name}.normals')
    np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]]).astype('<u4').tofile(f'{work}/{name}.triangles')


def polish(job):
    """Puts the thinned points back on the exact surface and takes their exact normals."""
    name, work = job
    field = shapes.PARTS[name][0]
    points = np.fromfile(f'{work}/{name}.thin.points', '<f4').reshape(-1, 3).astype(float)
    points = shapes.settle(field, points, .2, 2)
    points.astype('<f4').tofile(f'{work}/{name}.thin.points')
    shapes.grad(field, points, .05)[0].astype('<f4').tofile(f'{work}/{name}.thin.normals')


def picture(work):
    """Both baked pictures in one: shadow in the top half, the light bar's glow in the lower half."""
    shadow, lamp = (np.array(Image.open(f'{work}/{n}.png')).astype(float) / 255 for n in ('shadow', 'lamp'))
    solid, dark, lit = shadow[..., 3], shadow[..., 0], np.clip(lamp[..., 0], 0, 1)
    # Past the edge the nearest shade goes on, so no dark line shows there
    nearest = tuple(distance_transform_edt(solid < .995, return_distances=False, return_indices=True))
    dark = np.clip(dark / np.percentile(dark[solid > .99], 99), 0, 1)[nearest]
    bright = (lit > .8).astype(float)
    glow = np.clip(np.clip(gaussian_filter(lit, 2), 0, 1) * .75 + (gaussian_filter(bright, 14) + gaussian_filter(bright, 60)) * .9, 0, 1)
    both = Image.fromarray((np.concatenate([dark, glow]) * 255).astype('u1')).resize((1536, 2322), Image.LANCZOS)
    both.save(OUT / 'controller-light.webp', quality=82, method=6)


if __name__ == '__main__':
    blender = os.environ.get('BLENDER') or shutil.which('blender')
    if not blender:
        sys.exit('Blender was not found. Set BLENDER to the path of its program.')
    with tempfile.TemporaryDirectory() as work:
        jobs = [(name, work) for name in shapes.PARTS]
        places = {name: dict(zip(('axes', 'at'), (v.tolist() for v in frame.matrix()))) for name, frame in shapes.F.items()}
        Path(work, 'places.json').write_text(json.dumps(places))
        with ProcessPoolExecutor(3) as pool:
            list(pool.map(shape, jobs))
            subprocess.run(['node', HERE / 'thin.mjs', work], check=True)
            list(pool.map(polish, jobs))
        subprocess.run([blender, '-b', '-P', HERE / 'bake.py', '--', work], check=True, stdout=subprocess.DEVNULL)
        picture(work)
        subprocess.run(['node', HERE / 'pack.mjs', work, OUT / 'controller.glb'], check=True)
