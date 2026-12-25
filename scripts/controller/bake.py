"""Works out two pictures in Blender, seen from the front: the shadow in every gap, and the light bar shining on the parts beside it. Run by build.py."""
import json
import math
import sys

import bpy
import numpy as np
from mathutils import Matrix

work = sys.argv[sys.argv.index('--') + 1]
places = json.load(open(f'{work}/places.json'))
scene = bpy.context.scene
for thing in list(bpy.data.objects):
    bpy.data.objects.remove(thing)


def principled(name, **inputs):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    node = next(n for n in material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for key, value in inputs.items():
        node.inputs[key.replace('_', ' ')].default_value = value
    return material


paper = principled('paper', Base_Color=(.8, .8, .8, 1), Roughness=1, Specular_IOR_Level=0)
lamp = principled('lamp', Emission_Color=(1, 1, 1, 1), Emission_Strength=6)
whole = ('shell', 'core', 'touch', 'glow')  # only these are in the picture, the rest just shade them


def add(name, where=Matrix(), mirrored=False):
    points = np.fromfile(f'{work}/{name}.thin.points', '<f4')
    normals = np.fromfile(f'{work}/{name}.thin.normals', '<f4').reshape(-1, 3)
    triangles = np.fromfile(f'{work}/{name}.thin.triangles', '<u4').astype(np.int32)
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(len(points) // 3)
    mesh.vertices.foreach_set('co', points)
    mesh.loops.add(len(triangles))
    mesh.loops.foreach_set('vertex_index', triangles)
    mesh.polygons.add(len(triangles) // 3)
    mesh.polygons.foreach_set('loop_start', np.arange(0, len(triangles), 3, dtype=np.int32))
    mesh.update()
    mesh.validate()
    mesh.shade_smooth()
    mesh.normals_split_custom_set_from_vertices(normals.tolist())
    mesh.materials.append(paper)
    if mirrored:
        mesh.transform(Matrix.Diagonal((-1, 1, 1, 1)))
        mesh.flip_normals()
    thing = bpy.data.objects.new(name, mesh)
    thing.matrix_world = where
    thing.visible_camera = name in whole
    scene.collection.objects.link(thing)
    return thing


def at(name, x=0, y=0, z=0, turn=0):
    axes, middle = places[name]['axes'], places[name]['at']
    place = Matrix([[*axes[i], middle[i]] for i in range(3)] + [[0, 0, 0, 1]])
    return place @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, 'Z')


bar = [add(name) for name in whole][-1]
for name in ('bumper', 'trigger'):
    add(name)
    add(name, mirrored=True)
for x, y in ((0, 11.2), (11.2, 0), (0, -11.2), (-11.2, 0)):
    add('button', at('face', x, y))
for turn in (0, 90, 180, 270):
    add('key', at('cross', turn=turn))
add('little', at('back', turn=7.5))
add('little', at('start', turn=-7.5))
add('home', at('home'))
add('mute', at('mute'))
for stick in ('ls', 'rs'):
    add('cap', at(stick, z=-9.5))

world = scene.world = bpy.data.worlds.new('sky')
world.use_nodes = True
sky = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
sky.inputs[0].default_value = (1, 1, 1, 1)

lens = bpy.data.cameras.new('camera')
lens.type, lens.ortho_scale = 'ORTHO', 172
scene.camera = bpy.data.objects.new('camera', lens)
scene.camera.location = (0, 1, 200)
scene.collection.objects.link(scene.camera)

scene.render.engine = 'CYCLES'
scene.cycles.samples, scene.cycles.max_bounces, scene.cycles.use_denoising = 384, 3, True
scene.render.resolution_x, scene.render.resolution_y = 2048, 1548
scene.render.film_transparent = True
scene.view_settings.view_transform = 'Raw'
cards = bpy.context.preferences.addons['cycles'].preferences
try:
    cards.compute_device_type = 'OPTIX'
    cards.get_devices()
    for card in cards.devices:
        card.use = card.type == 'OPTIX'
    scene.cycles.device = 'GPU'
except TypeError:
    pass  # no such graphics card: the processor does it, slower

scene.render.filepath = f'{work}/shadow.png'
bpy.ops.render.render(write_still=True)

sky.inputs[1].default_value = 0
bar.data.materials[0] = lamp
bar.visible_camera = False
scene.render.filepath = f'{work}/lamp.png'
bpy.ops.render.render(write_still=True)
