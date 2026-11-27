"""Bake Saltwake's original low-poly models into transparent sprite atlases."""
import math
from pathlib import Path
import random
import sys
from tempfile import TemporaryDirectory

import bpy
from mathutils import Vector
import numpy as np

OUT = Path(__file__).resolve().parents[1] / "public" / "sprites"
TAU = math.tau
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_adaptive_sampling = False
scene.cycles.max_bounces = 3
scene.render.threads_mode = "FIXED"
scene.render.threads = 6
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("Slate ambient")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (.26, .34, .49, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = .23

camera = bpy.data.objects.new("Isometric camera", bpy.data.cameras.new("Orthographic"))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.type = "ORTHO"
camera.rotation_euler = (math.radians(60), 0, math.radians(45))
basis = camera.rotation_euler.to_matrix()


def light(name, offset, color, energy, size):
    data = bpy.data.lights.new(name, "AREA")
    data.color, data.energy, data.shape, data.size = color, energy, "DISK", size
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = basis @ Vector(offset) + Vector((0, 0, 1.2))
    obj.rotation_euler = (Vector((0, 0, 1.2)) - obj.location).to_track_quat("-Z", "Y").to_euler()


light("Torch key", (-3.2, 4.6, 4.1), (1, .74, .48), 620, 2.4)
light("Moon rim", (2.4, 3, -3.6), (.44, .66, 1), 590, 2)
light("Stone bounce", (3, .6, 4), (.75, .83, 1), 120, 4)

models = bpy.data.collections.new("Model")
scene.collection.children.link(models)


def material(name, rgb, metal=0, emission=0, rough=.67):
    color = tuple(((int(rgb[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4))
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = emission
    return mat


steel = material("Forged steel", "90a6b4", .58, rough=.32)
edge = material("Polished edge", "b7ccd3", .41, rough=.31)
iron = material("Blackened steel", "353b47", .45)
gold = material("Burnished brass", "c59943", .48, rough=.32)
dark_gold = material("Oxidized brass", "74532e", .28)
red = material("Oxblood cloth", "a33139")
red_dark = material("Deep carmine", "691e34")
leather = material("Worn calfskin", "6a452f")
leather_dark = material("Boot leather", "44302c")
linen = material("Old canvas", "aaa081")
skin = material("Weathered skin", "bb8262")
olive = material("Drowned skin", "788360")
sinew = material("Sinew", "52644e")
bone = material("Salt-bleached bone", "b2af83")
rust = material("Pitted plate", "534a4b", .43)
rust_edge = material("Corroded edge", "9a7055", .37)
sea = material("Sea cloak", "375358")
rune = material("Runelight", "65c3bf", emission=.65)
eyes = material("Pale grave light", "d9edbb", emission=1)
stone = material("Weathered limestone", "757e78")
stone_edge = material("Hewn limestone", "a09d86")
stone_dark = material("Carved recess", "454c4d")
moss = material("Crustose lichen", "73794b")
wood = material("Old oak", "71513a")
wood_dark = material("Oak bark", "44332b")
wood_light = material("Scraped wood", "98704a")
leaves = [material("Oak canopy " + rgb, rgb) for rgb in ("455439", "59623a", "6c7045", "384831")]


def clear_model():
    for obj in list(models.objects):
        data = obj.data
        bpy.data.objects.remove(obj, do_unlink=True)
        if data is not None and data.users == 0:
            bpy.data.meshes.remove(data)


def joint(name, at=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    models.objects.link(obj)
    obj.parent, obj.location = parent, at
    return obj


def mesh(name, verts, faces, mat, parent, at=(0, 0, 0), bevel=0, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    models.objects.link(obj)
    obj.parent, obj.location = parent, at
    data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = smooth
    if bevel:
        modifier = obj.modifiers.new("Caught edges", "BEVEL")
        modifier.width, modifier.segments = bevel, 1
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def rings(name, levels, mat, parent, at=(0, 0, 0), sides=10, phase=0, smooth=False):
    """Sections are (z, x radius, y radius), with optional x/y center offsets."""
    verts = []
    for z, rx, ry, *center in levels:
        cx, cy = center or (0, 0)
        for i in range(sides):
            a = phase + i * TAU / sides
            verts.append((cx + math.cos(a) * rx, cy + math.sin(a) * ry, z))
    faces = [tuple(reversed(range(sides)))]
    for j in range(len(levels) - 1):
        a, b = j * sides, (j + 1) * sides
        faces.extend((a+i, a+(i+1)%sides, b+(i+1)%sides, b+i) for i in range(sides))
    faces.append(tuple(range(len(verts)-sides, len(verts))))
    return mesh(name, verts, faces, mat, parent, at, smooth=smooth)


def box(name, at, size, mat, parent, bevel=.018):
    x, y, z = (s / 2 for s in size)
    verts = [(-x,-y,-z), (x,-y,-z), (x,y,-z), (-x,y,-z),
             (-x,-y,z), (x,-y,z), (x,y,z), (-x,y,z)]
    return mesh(name, verts, [(3,2,1,0), (4,5,6,7), (0,1,5,4), (1,2,6,5),
                              (2,3,7,6), (3,0,4,7)], mat, parent, at, bevel)


def ellipsoid(name, at, size, mat, parent, sides=10, smooth=True):
    rx, ry, rz = size
    levels = [(math.sin(a)*rz, max(.02, math.cos(a))*rx, max(.02, math.cos(a))*ry)
              for a in (-math.pi/2, -1, -.52, 0, .52, 1, math.pi/2)]
    return rings(name, levels, mat, parent, at, sides, smooth=smooth)


def rod(name, a, b, ra, rb, mat, parent, sides=7):
    delta = Vector(b) - Vector(a)
    obj = rings(name, [(0, ra, ra), (delta.length, rb, rb)], mat, parent, a, sides)
    obj.rotation_euler = delta.to_track_quat("Z", "Y").to_euler()
    return obj


def plate(name, outline, y, thick, mat, parent, bevel=.012):
    verts = [(x, side, z) for side in (y - thick/2, y + thick/2) for x, z in outline]
    n = len(outline)
    faces = [tuple(range(n)), tuple(reversed(range(n, 2*n)))]
    faces += [(i, i+n, (i+1)%n+n, (i+1)%n) for i in range(n)]
    # Outlines run counterclockwise in the front (X/Z) plane.
    return mesh(name, verts, faces, mat, parent, bevel=bevel)


def drape(name, parent, top, bottom, width, mat, front=False, torn=False):
    # Three rows give a heavy cloth fold and keep the asymmetrical hem visible.
    side = -1 if front else 1
    verts = []
    for j in range(3):
        for i in range(7):
            u = i / 3 - 1
            z = top + (bottom - top) * j / 2
            if j == 2:
                z += (.13 * (i % 3) if torn else .12 * abs(u))
            verts.append((u * width * (.73 + .135*j), side * (.21 + .095*j + .055*(i % 2)), z))
    faces = [(i, i+1, i+8, i+7) for i in list(range(6)) + list(range(7, 13))]
    obj = mesh(name, verts, faces, mat, parent)
    obj.modifiers.new("Cloth thickness", "SOLIDIFY").thickness = .025
    return obj


def sword(hand, boss):
    metal = rust_edge if boss else edge
    rings("Wrapped grip", [(-.16,.045,.045), (.18,.045,.045)], leather_dark, hand)
    ellipsoid("Pommel", (0, 0, -.18), (.066,.054,.065), gold, hand, 8)
    box("Crossguard", (0, 0, .15), (.43 if boss else .35,.085,.07), rust_edge if boss else gold, hand)
    end = 1.32 if boss else 1.06
    rings("Diamond section blade", [(.18,.095,.041), (.26,.10,.04), (end-.19,.077,.028),
                                    (end,.001,.001)], metal, hand, sides=4)
    box("Blade fuller", (0,-.044,.58), (.023,.014,.54), rune if boss else steel, hand, .004)
    if boss:
        for z in (.39, .57, .75):
            rod("Engraved rune", (-.043,-.039,z), (.039,-.039,z+.054), .012,.008,rune,hand)


def shield(hand):
    outline = [(0,-.48), (.19,-.22), (.27,.15), (.21,.32), (0,.35), (-.21,.32), (-.27,.15), (-.19,-.22)]
    plate("Kite shield brass rim", outline, -.10, .085, gold, hand, .022)
    plate("Oxblood enamel", [(x*.86, z*.87) for x,z in outline], -.15, .036, red_dark, hand)
    box("Gilt heraldic cross", (0,-.185,-.018), (.062,.035,.5), gold, hand)
    box("Cross arms", (0,-.185,.112), (.31,.035,.054), gold, hand)
    ellipsoid("Shield boss", (0,-.21,.11), (.085,.052,.072), edge, hand, 8)
    for x in (-.19,.19):
        ellipsoid("Rivet", (x,-.174,.19), (.034,.022,.034), gold, hand, 8)


def character(kind):
    root = joint(kind)
    undead, boss, warden = kind == "ghoul", kind == "revenant", kind == "warden"
    npc = not (undead or boss or warden)
    armor = rust if boss else steel
    trim = rust_edge if boss else gold
    coat = {"ferrier": sea, "peddler": leather, "keeper": red_dark}.get(kind, sea if boss else red)
    torso = joint("Spine", parent=root)
    arms, legs = [], []
    if npc:
        rings("Layered coat", [(.08,.36,.25), (.55,.31,.21), (1.03,.25,.19), (1.57,.33,.21),
                               (1.70,.22,.16)], coat, torso, sides=12)
        drape("Folded stole", torso, 1.66, .13, .24, red if kind == "keeper" else linen, True)
    elif undead:
        rings("Gnarled torso", [(1,.23,.16), (1.26,.17,.13), (1.49,.27,.19),
                                (1.69,.33,.21), (1.82,.21,.17)], sinew, torso, sides=11)
        for i in range(4):
            z = 1.33 + i*.113
            for side in (-1,1):
                mid = (side*(.15+i*.018), -.208, z+.062)
                rod("Exposed rib", (side*.035,-.167,z), mid, .026,.029,bone,torso)
                rod("Rib tip", mid, (side*(.24+i*.02),-.105,z+.071),.029,.02,bone,torso)
        drape("Shredded loincloth", torso, 1.11, .67, .28, leather, True, True)
    else:
        rings("Breastplate", [(1.00,.26,.19), (1.21,.30,.20), (1.51,.39,.253),
                             (1.76,.42,.235), (1.89,.25,.18)], armor, torso, sides=10)
        for i in range(3):
            rings("Articulated waist lame", [(1.01+i*.089,.30+i*.014,.211+i*.012),
                                            (1.064+i*.089,.32+i*.014,.23+i*.012)], trim if i==0 else armor, torso)
        drape("Split tabard", torso, 1.67, .73, .21, coat, True, boss)
        drape("Shoulder cape", torso, 1.79, .23, .51, coat, torn=boss)
        if warden:
            box("Field pack", (0,.30,1.42), (.50,.27,.49), leather, torso, .072)
            box("Pack flap", (0,.415,1.55), (.52,.07,.22), leather_dark, torso, .036)
            for x in (-.14,.14):
                box("Pack strap", (x,.458,1.43), (.056,.027,.36), wood_light, torso)
                box("Strap buckle", (x,.473,1.39), (.082,.027,.07), gold, torso)
        else:
            for x in (-.29,.29):
                rod("Breastplate salt etching", (x,-.215,1.36), (x*.92,-.236,1.65), .022,.014,trim,torso)
    rings("Belt", [(1.08,.285,.219), (1.16,.286,.222)], leather_dark, torso, sides=12)
    box("Belt clasp", (0,-.245,1.126), (.134,.05,.099), iron if undead else trim, torso)

    head = joint("Head", (0, -.06 if undead else 0, 1.99 if undead else 1.96), torso)
    if warden or boss:
        rings("Great helm", [(-.15,.176,.156), (-.06,.219,.188), (.15,.225,.192), (.27,.17,.145),
                             (.31,.085,.078)], armor, head, sides=10, phase=math.pi/10)
        plate("Visor slit", [(-.185,.026), (.185,.026), (.183,.089), (-.183,.089)], -.176,.04,iron,head)
        plate("Visor brow", [(-.20,.081), (.20,.081), (.18,.145), (0,.183), (-.18,.145)],
              -.177,.074,trim if boss else edge,head)
        box("Visor ridge", (0,-.22,-.033), (.048,.032,.136), trim if boss else edge, head)
        for x in (-.115,-.075,.075,.115):
            box("Breath vent", (x,-.192,-.057), (.021,.025,.065), iron, head, .004)
        if boss:
            for side in (-1,1):
                rod("Crown horn", (side*.16,0,.19), (side*.28,.01,.34), .102,.06,trim,head)
                rod("Crown horn tip", (side*.28,.01,.34), (side*.31,.025,.52), .061,.009,trim,head)
                box("Grave eye", (side*.087,-.204,.056), (.067,.023,.03), rune, head)
    else:
        face = olive if undead else skin
        ellipsoid("Face", (0,-.064,.028), (.176,.15,.226), face, head)
        if undead:
            ellipsoid("Jaw", (0,-.14,-.105), (.13,.102,.077), bone, head)
            box("Mouth", (0,-.235,-.074), (.158,.028,.049), leather_dark, head)
        else:
            hood = red_dark if kind == "keeper" else (leather_dark if kind == "peddler" else linen)
            rings("Cowl", [(-.17,.23,.203,0,.044), (.05,.219,.198,0,.039),
                            (.22,.19,.166,0,.02), (.31,.06,.10,0,.025)], hood, head, sides=9)
            ellipsoid("Face in cowl", (0,-.139,.028), (.128,.094,.162), face, head)
            if kind == "ferrier":
                box("Weathered cap brim", (0,-.058,.128), (.42,.46,.058), sea, head)
        for side in (-1,1):
            box("Eye", (side*.077,-.226,.061), (.071,.038,.035), eyes if undead else iron, head, .012)
            if undead:
                rod("Brow ridge", (side*.02,-.222,.085), (side*.14,-.194,.125), .034,.024,sinew,head)

    for side in (-1,1):
        upper = joint("Shoulder", (side*(.35 if npc else .40), 0, 1.68), torso)
        fore = joint("Elbow", (0,0,-.385), upper)
        hand = joint("Wrist", (0,0,-.368), fore)
        upper_mat = coat if npc else olive if undead else iron
        ellipsoid("Upper arm", (0,0,-.19), (.105,.105,.25), upper_mat, upper)
        ellipsoid("Forearm", (0,0,-.18), (.105 if undead else .129,.109,.21), upper_mat if npc or undead else armor, fore)
        ellipsoid("Hand", (0,0,-.013), (.087,.065,.115), skin if npc else sinew if undead else armor, hand)
        if undead:
            for k in range(3):
                rod("Claw", ((k-1)*.063,-.04,-.055), ((k-1)*.07,-.13,-.21+k*.018), .026,.007,bone,hand)
        elif not npc:
            for i in range(3):
                rings("Overlapping pauldron", [(-.18+i*.077,.179-i*.015,.14),
                      (-.105+i*.082,.235-i*.025,.177-i*.01)], trim if i!=1 else armor, upper, sides=9)
            rings("Gauntlet cuff", [(-.31,.137,.133),(-.245,.136,.131)], trim, fore)
            if side == 1:
                sword(hand, boss)
            elif warden:
                shield(hand)
        arms.append((upper, fore, hand))

        thigh = joint("Hip", (side*.17,0,1.035), root)
        calf = joint("Knee", (0,0,-.48), thigh)
        foot = joint("Ankle", (0,0,-.455), calf)
        ellipsoid("Thigh", (0,0,-.20), (.14,.13,.29), olive if undead else leather_dark, thigh)
        ellipsoid("Shin", (0,0,-.21), (.121,.126,.23), sinew if undead else leather_dark if npc else armor, calf)
        ellipsoid("Foot", (0,-.086,-.028), (.12,.21,.078), olive if undead else leather_dark, foot)
        if not undead and not npc:
            ellipsoid("Knee plate", (0,-.12,-.016), (.147,.075,.132), trim, calf, 8)
            box("Greave ridge", (0,-.119,-.22), (.064,.046,.32), edge if warden else rust_edge, calf)
            ellipsoid("Sabatons", (0,-.15,-.014), (.114,.137,.062), armor, foot)
        legs.append((thigh, calf, foot))

    if kind == "ferrier":
        rod("Ferryman's oar", (0,0,-.84), (0,0,1.17), .044,.041,wood_light,arms[1][2])
        plate("Oar blade", [(-.105,.69),(.105,.69),(.14,1.33),(.09,1.49),(-.09,1.49),(-.14,1.33)],
              0,.065,wood,arms[1][2])
    if kind == "peddler":
        box("Peddler's satchel", (-.32,.20,1.02), (.35,.26,.35), leather_dark, torso,.052)
        box("Satchel buckle", (-.32,.351,1.06), (.096,.04,.083), gold, torso)
    if kind == "keeper":
        ellipsoid("Belt reliquary", (.16,-.29,1.02), (.096,.069,.115), gold, torso)
    return root, torso, head, arms, legs


def pose(rig, kind, direction, frame, portrait=False):
    root, torso, head, arms, legs = rig
    angle = direction * TAU / 8
    facing = math.atan2(.5 * math.sin(angle), math.cos(angle))
    dead = frame == 6 and kind in ("ghoul", "revenant")
    yaw = math.pi/4 + facing
    root.rotation_euler = (1.43 if dead else 0, 0, yaw)
    root.location = (-1.13*math.sin(yaw), 1.13*math.cos(yaw), .26) if dead else (0,0,0)
    ghoul, boss, hero = kind == "ghoul", kind == "revenant", kind == "warden"
    walk_count = 4 if hero else 3
    moving = (hero or ghoul or boss) and 0 < frame <= walk_count
    attack = frame > walk_count and not dead
    phase = TAU * (frame-1) / walk_count + .34
    stride = math.sin(phase) if moving else 0
    wind, sweep, follow = (frame == 5, frame == 6, frame == 7) if hero else (False, frame == 4, frame == 5)
    twist = (.48 if wind else -.65 if sweep else -.29 if follow else stride*.09) if attack else stride*.09

    torso.location.z = -.034*abs(stride)
    torso.rotation_euler = (.24 if ghoul else .06 if boss else 0, 0, twist)
    head.rotation_euler = (-.12 if ghoul else 0, .06 if portrait else 0, -.27 if portrait else -twist*.38)
    for i, (upper, fore, hand) in enumerate(arms):
        side = 2*i-1
        upper.rotation_euler = ((-.34 if ghoul else -.10) - side*stride*.47, -side*.15, 0)
        fore.rotation_euler = (-.34 if ghoul else -.36, 0, 0)
        hand.rotation_euler = (-.28, 0, 0)
        thigh, calf, foot = legs[i]
        swing = side*stride
        thigh.rotation_euler = (swing*.62 + (.12 if ghoul else 0), 0, side*.028)
        calf.rotation_euler = (max(0, -swing)*.68 + (.13 if ghoul else .04), 0, 0)
        foot.rotation_euler = (-thigh.rotation_euler.x-calf.rotation_euler.x, 0, 0)
    if hero:
        arms[0][0].rotation_euler = (-.45 if attack else -.16, .20, -.22)
        arms[0][1].rotation_euler.x = -.94 if attack else -.63
        arms[0][2].rotation_euler.x = .94 if attack else .65
    if hero or boss:
        upper, fore, hand = arms[1]
        if attack:
            upper.rotation_euler = ((-.60, -.93, .56) if wind else (-1.19, -.48, -.72) if sweep
                                    else (-.63,.37,-.88))
            fore.rotation_euler.x = -.71 if wind else -.23 if sweep else -.70
            hand.rotation_euler = (-.15 if wind else .5, -.78 if sweep else .4, -.32)
        else:
            fore.rotation_euler.x = -.87 if portrait else -.72
            hand.rotation_euler = (.97, .15, -.16) if portrait else (-.66, .37, -.16)
    if ghoul and attack:
        for i,(upper,fore,_) in enumerate(arms):
            upper.rotation_euler = (-1.43 if sweep else -.95, (.37 if sweep else .69)*(1-2*i), 0)
            fore.rotation_euler.x = -.21 if sweep else -.72
    if kind == "ferrier":
        arms[1][1].rotation_euler.x = -.58
        arms[1][2].rotation_euler = (.61,-.23,.08)
    if dead:
        # Tuck away the blade and fold one leg so the whole corpse fits its cell.
        legs[1][0].rotation_euler.y = .4
        legs[1][1].rotation_euler.x = .38
        torso.rotation_euler = (0, 0, 0)
        for i,(upper,fore,hand) in enumerate(arms):
            upper.rotation_euler = (.02, (.86 if i == 0 else -.61), 0)
            fore.rotation_euler = (-.31, 0, .15)
            hand.rotation_euler = (0, -.34 if boss else -.8, 0)


def column(root, rng):
    for z, size, mat in [(0.10, .79, stone), (.23, .68, stone_edge), (.35,.55,stone_dark),
                         (1.96,.55,stone_edge), (2.08,.68,stone_dark), (2.21,.77,stone)]:
        box("Chamfered masonry", (0,0,z), (size,size,.15), mat, root, .046)
    rings("Fluted shaft", [(.36,.305,.305), (1.89,.245,.245), (2,.29,.29)],
          stone, root, sides=12)
    for i in range(8):
        angle = i * TAU / 8
        x, y = math.cos(angle), math.sin(angle)
        rod("Fluting", (x*.28,y*.28,.39), (x*.236,y*.236,1.9), .027,.024,stone_edge,root)
    for i in range(32):
        angle = i * TAU / 32
        x, y = math.cos(angle), math.sin(angle)
        z = rng.uniform(.38,1.97)
        radius = .298 - (z-.38)*.035
        ellipsoid("Lichen", (x*radius,y*radius,z), (.027,.026,rng.uniform(.024,.085)), moss,root,6)
    for i in range(4):
        a = i*TAU/4
        crest = joint("Capital carving", (math.sin(a)*.34,-math.cos(a)*.34,2.18),root)
        crest.rotation_euler.z = a
        plate("Cut lozenge", [(0,-.09),(.082,0),(0,.09),(-.082,0)], 0,.023,stone_dark,crest)
        plate("Raised diamond", [(0,-.057),(.044,0),(0,.057),(-.044,0)], -.016,.023,stone_edge,crest)


def brazier(root):
    box("Stone plinth", (0,0,.061), (.54,.54,.122), stone,root,.039)
    for i in range(3):
        a = i*TAU/3
        x, y = math.cos(a), math.sin(a)
        rod("Curved iron leg", (x*.25,y*.25,.13),(x*.12,y*.12,.45), .053,.042,iron,root)
        rod("Iron leg to bowl", (x*.12,y*.12,.45),(x*.26,y*.26,.70), .042,.057,iron,root)
    rings("Forged bowl", [(.61,.15,.15),(.68,.23,.23),(.87,.39,.39),
                          (.91,.40,.40),(.94,.367,.367)], iron,root, sides=14)
    rings("Hot iron rim", [(.87,.396,.396),(.922,.402,.402)],rust_edge,root,sides=14)
    ember = material("Living coals", "c75a28", emission=.8)
    for i in range(8):
        a = i*TAU/8
        ellipsoid("Coal", (.22*math.cos(a),.22*math.sin(a),.941), (.103,.104,.052), ember,root,6)


def chest(root, opened):
    box("Oak coffer", (0,0,.27), (1.17,.72,.48), wood,root,.054)
    box("Plinth", (0,0,.085), (1.21,.76,.11), dark_gold,root,.027)
    box("Interior", (0,0,.509), (1.055,.60,.026), leather_dark,root)
    for y in (-.331,.331):
        box("Oak rim", (0,y,.51), (1.16,.075,.075), wood_light,root)
    lid = joint("Lid hinge", (0,.341,.515),root)
    lid.rotation_euler.x = -1.14 if opened else 0
    box("Domed lid base", (0,-.341,.057), (1.22,.742,.141), wood, lid,.043)
    box("Domed lid crown", (0,-.341,.145), (1.103,.595,.114), wood_light,lid,.047)
    for x in (-.44,.44):
        box("Upright brass strap", (x,-.375,.29), (.082,.039,.42), gold,root)
        box("Brass lid strap", (x,-.341,.151), (.092,.68,.11), gold,lid,.031)
        for z in (.19,.40):
            ellipsoid("Stud", (x,-.403,z), (.024,.021,.025), edge,root,8)
    box("Brass mouth", (0,-.374,.516), (1.11,.039,.057), gold,root)
    box("Lid edging", (0,-.698,.064), (1.16,.05,.073), gold,lid,.012)
    box("Lock escutcheon", (0,-.391,.433), (.194,.07,.167), gold,root,.026)
    box("Key slot", (0,-.432,.432), (.028,.025,.063), iron,root,.007)


def tree(root, rng, alive):
    trunk = [(0,0,.02),(-.12,.04,.47),(.12,.10,1.06),(.06,.02,1.63),(-.12,.06,2.1)]
    for i, (a,b) in enumerate(zip(trunk,trunk[1:])):
        rad = .26 - i*.053
        rod("Weathered trunk", a,b,rad,rad-.041,wood,root)
        for k in range(3):
            angle = (k/3 + i*.07)*TAU
            x, y = math.cos(angle) * rad*.88, math.sin(angle) * rad*.88
            rod("Bark seam", (a[0]+x,a[1]+y,a[2]), (b[0]+x*.8,b[1]+y*.8,b[2]), .034,.018,wood_dark,root)
    for i in range(5):
        a = i*TAU/5
        x,y = math.cos(a),math.sin(a)
        rod("Exposed root", (x*.59,y*.59,.028),(x*.09,y*.09,.27), .027,.135,wood_dark,root)
    for i in range(7):
        angle = i*TAU/7 + rng.uniform(-.24,.24)
        x,y = math.cos(angle), math.sin(angle)
        z = 1.04 + rng.random()*.82
        elbow = (x*.61,y*.61,z+.34)
        fork = (x*.85-y*.19,y*.85+x*.19,z+.91)
        tip = (x*1.13-y*.17,y*1.13+x*.17,z+1.21)
        rod("Bough", (.04,.04,z),elbow,.14,.085,wood,root)
        rod("Crooked limb", elbow,fork,.09,.050,wood,root)
        rod("Limb end", fork,tip,.048,.011,wood_light,root)
        rod("Twig", elbow,(x*.84+y*.27,y*.84-x*.27,z+.70),.052,.008,wood_dark,root)
        if alive:
            for j in range(15):
                p = (tip[0]+rng.uniform(-.42,.42), tip[1]+rng.uniform(-.39,.39), tip[2]+rng.uniform(-.27,.31))
                size = rng.uniform(.14,.33)
                ellipsoid("Oak leaf spray", p, (size,size*.88,size*.59), leaves[(i+j)%4], root, 7, smooth=False)
    if alive:
        for i in range(9):
            p = (rng.uniform(-.53,.36), rng.uniform(-.42,.48), 2.85+rng.uniform(-.2,.23))
            ellipsoid("Crown leaf spray", p, (.28,.27,.19), leaves[i%4], root, 7, smooth=False)


def grave(root):
    root.rotation_euler.z = .18
    box("Sunken base", (0,0,.068), (.72,.55,.135),stone_dark,root,.05)
    outline = [(-.276,.10),(.276,.10),(.257,.65),(.194,.81),(0,.95),(-.195,.81),(-.245,.63)]
    plate("Eroded marker", outline, 0,.20,stone,root,.045)
    plate("Inset epitaph", [(x*.69,z*.78+.09) for x,z in outline], -.108,.023,stone_dark,root)
    box("Relief cross", (0,-.134,.58), (.077,.029,.303),stone_edge,root)
    box("Relief arms", (0,-.135,.613), (.23,.029,.056),stone_edge,root)
    for i in range(3):
        box("Worn inscription", (-.04*(i%2),-.135,.33-i*.054), (.16-i*.02,.024,.015),stone_edge,root,.004)


def boat(root):
    root.rotation_euler.z = .13
    # A hollow clinker hull, built as longitudinal sections.
    sides = [(-1.48,.025,.31),(-.99,.38,.11),(-.50,.54,.027),(0,.59,0),(.57,.55,.035),
             (1.02,.36,.14),(1.50,.03,.32)]
    for side in (-1,1):
        for row in range(4):
            verts = []
            for x,w,z in sides:
                for t in (row/4, (row+1)/4+.025):
                    verts.append((x, side*w*(.42+.58*t), z+.31*t))
            faces = [(2*i,2*i+2,2*i+3,2*i+1) for i in range(len(sides)-1)]
            obj = mesh("Clinker strake",verts,[f[::-1] for f in faces] if side == -1 else faces,
                       (wood_dark, wood, wood_dark, wood_light)[row],root)
            obj.modifiers.new("Plank thickness","SOLIDIFY").thickness = .03
        for (x,w,z),(xx,ww,zz) in zip(sides,sides[1:]):
            rod("Gunwale", (x,side*w,z+.32),(xx,side*ww,zz+.32),.042,.043,wood_light,root)
    box("Floorboards",(0,0,.115),(1.93,.48,.077),wood_dark,root)
    for x,w in [(-.67,.85),(0,1.15),(.66,.85)]:
        box("Thwart",(x,0,.293),(.171,w,.078),wood_light,root)
    oar = joint("Stowed oar",(.10,0,.43),root)
    oar.rotation_euler = (0,math.pi/2,.47)
    rod("Oar shaft", (0,0,-.74),(0,0,.68),.032,.035,wood_light,oar)
    plate("Oar paddle", [(-.084,.52),(.084,.52),(.099,.94),(-.12,.94)], 0,.04,wood,oar)


def barrel(root):
    rings("Oak staves", [(0,.26,.26),(.13,.31,.31),(.39,.345,.345),
                        (.66,.311,.311),(.72,.26,.26)], wood,root,sides=12)
    for i in range(12):
        a = i*TAU/12
        x,y = math.cos(a),math.sin(a)
        for lo,hi,r1,r2 in [(.08,.39,.286,.345),(.39,.678,.345,.291)]:
            rod("Stave join", (x*r1,y*r1,lo),(x*r2,y*r2,hi),.011,.012,wood_dark,root)
    for z,r in [(.15,.323),(.53,.343),(.667,.309)]:
        rings("Iron hoop",[(z,r,r),(z+.052,r-.005,r-.005)],iron,root,sides=12)
    rings("Inset head",[(.71,.231,.231),(.735,.23,.23)],wood_light,root,sides=12)
    for y in (-.115,.09):
        box("Head seam",(0,y,.739),(.38,.017,.011),wood_dark,root,.002)


def crate(root):
    box("Rough pine crate",(0,0,.32),(.64,.63,.64),wood_dark,root,.024)
    for i in range(4):
        z = .086+i*.155
        box("End board",(0,-.318,z),(.64,.036,.143),wood,root,.013)
        box("Side board",(.318,0,z),(.036,.64,.143),wood,root,.013)
        box("Side board",(-.318,0,z),(.036,.64,.143),wood,root,.013)
        box("Lid board",(0,-.232+i*.155,.642),(.64,.145,.036),wood_light,root,.012)
    rod("End brace",(-.28,-.353,.08),(.28,-.353,.59),.051,.048,wood_light,root,4)
    rod("Side brace",(.354,-.28,.076),(.354,.27,.59),.047,.044,wood_light,root,4)


def render(cell, anchor, pixels_per_unit, probe):
    width, height = cell
    x, y = anchor
    scene.render.resolution_x, scene.render.resolution_y = cell
    scene.render.resolution_percentage = 100
    camera.data.ortho_scale = max(cell) / pixels_per_unit
    camera.location = basis @ Vector(((width/2-x)/pixels_per_unit, (y-height/2)/pixels_per_unit, 13))
    scene.render.filepath = str(probe)
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(str(probe), check_existing=False)
    img.colorspace_settings.name = "Non-Color"
    pixels = np.empty(width*height*4, dtype=np.float32)
    img.pixels.foreach_get(pixels)
    bpy.data.images.remove(img)
    return pixels.reshape(height,width,4)[::-1]


def quantize(rgba):
    """Median-cut a per-sheet palette, then choose the nearest dithered color."""
    opaque = rgba[...,3] >= .57
    rgb = np.clip((rgba[...,:3][opaque] - .35) * 1.12 + .363, 0, 1)
    samples = np.round(rgb*255).astype(np.int16)
    colors, counts = np.unique(samples, return_counts=True, axis=0)
    bins = [np.arange(len(colors))]
    while len(bins) < 256:
        scores = [float(np.ptp(colors[b], axis=0).max()) * np.sqrt(counts[b].sum()) for b in bins]
        pick = int(np.argmax(scores))
        if scores[pick] == 0:
            break
        b = bins.pop(pick)
        channel = np.ptp(colors[b],axis=0).argmax()
        b = b[np.argsort(colors[b,channel], kind="stable")]
        mass = np.cumsum(counts[b])
        cut = min(len(b)-1, int(np.searchsorted(mass, mass[-1]/2)) + 1)
        bins.extend((b[:cut],b[cut:]))
    palette = np.round([np.average(colors[b],axis=0,weights=counts[b]) for b in bins]).astype(np.float32)
    yy, xx = np.nonzero(opaque)
    dither = (BAYER[yy%4,xx%4] - 7.5) * .97
    out = np.zeros_like(rgba)
    for start in range(0,len(samples),4096):
        stop = start + 4096
        probes = samples[start:stop] + dither[start:stop,None]
        nearest = ((probes[:,None,:] - palette[None,:,:])**2).sum(axis=2).argmin(axis=1)
        out[yy[start:stop],xx[start:stop],:3] = palette[nearest]/255
    out[...,3] = opaque
    return out


def atlas(name, cell, cols, rows, frames, probe):
    width, height = cell
    rgba = np.zeros((height*rows,width*cols,4), dtype=np.float32)
    for col, row, anchor, ppu in frames:
        rgba[row*height:(row+1)*height,col*width:(col+1)*width] = render(cell,anchor,ppu,probe)
    pixels = quantize(rgba)
    output = bpy.data.images.new(name,width*cols,height*rows,alpha=True)
    output.colorspace_settings.name = "Non-Color"
    output.pixels.foreach_set(np.ascontiguousarray(pixels[::-1]).ravel())
    output.file_format = "PNG"
    output.filepath_raw = str(OUT/f"{name}.png")
    output.save()
    bpy.data.images.remove(output)
    print(f"Baked {name}.png ({width*cols} x {height*rows})",flush=True)


def walkers(kind, cols, ppu):
    rig = character(kind)
    for direction in range(8):
        for frame in range(cols):
            pose(rig,kind,direction,frame)
            yield frame,direction,(32,53),ppu-2 if frame == 6 and kind == "revenant" else ppu


def townspeople():
    for row, kind in enumerate(("ferrier","peddler","keeper")):
        clear_model()
        rig = character(kind)
        for direction in range(8):
            pose(rig,kind,direction,0)
            yield direction,row,(32,53),22


def props():
    for i, make in enumerate((
        lambda r: column(r,random.Random(38)), brazier,
        lambda r: chest(r,False), lambda r: chest(r,True),
        lambda r: tree(r,random.Random(71),True), lambda r: tree(r,random.Random(98),False),
        grave, boat, barrel, crate,
    )):
        clear_model()
        root = joint("Scenery")
        make(root)
        yield i%5,i//5,(32,77),16.5 if i == 4 else 20


def main():
    # Optional sheet names after -- let artists iterate on one atlas.
    names = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    OUT.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(prefix="saltwake-") as tmp:
        probe = Path(tmp)/"frame.png"
        for kind,cols,ppu in [("warden",8,23),("ghoul",7,22),("revenant",7,22)]:
            if not names or kind in names:
                clear_model()
                atlas(kind,(64,64),cols,8,walkers(kind,cols,ppu),probe)
        if not names or "warden_paperdoll" in names:
            clear_model()
            rig = character("warden")
            pose(rig,"warden",1.18,0,portrait=True)
            atlas("warden_paperdoll",(96,128),1,1,[(0,0,(48,114),53)],probe)
        if not names or "npcs" in names:
            atlas("npcs",(64,64),8,3,townspeople(),probe)
        if not names or "props" in names:
            atlas("props",(64,96),5,2,props(),probe)


if __name__ == "__main__":
    main()
