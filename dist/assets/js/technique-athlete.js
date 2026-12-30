/* Cornerwork's original articulated training model.
 * World: +X toward target, +Y up, +Z anatomical left (orthodox).
 * Physical bone lengths, two-bone IK, actual depth testing, and a single
 * hand coordinate frame (long axis, palm normal, handed medial thumb).
 */
(() => {
  'use strict';
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const mul = (a, s) => a.map((v) => v * s);
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const norm = (a) => Math.hypot(...a);
  const unit = (a) => mul(a, 1 / Math.max(norm(a), 1e-7));
  const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const reject = (v, axis) => sub(v, mul(axis, dot(v, axis)));
  const UP = [0, 1, 0],
    FWD = [1, 0, 0],
    LEFT = [0, 0, 1];
  const rad = (n) => (n * Math.PI) / 180;
  const yawAxes = (yaw) => ({
    left: [Math.sin(yaw), 0, Math.cos(yaw)],
    front: [Math.cos(yaw), 0, -Math.sin(yaw)],
  });
  const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const skin = rgb('bc9171'),
    skinDark = rgb('a2775c'),
    cloth = rgb('303238'),
    seam = rgb('4d5058');
  const shorts = rgb('24262c'),
    band = rgb('181a1e'),
    hair = rgb('292328'),
    boot = rgb('282a30');
  const red = rgb('ca413b'),
    blue = rgb('367fab'),
    redTrim = rgb('db6860'),
    blueTrim = rgb('69afd5');
  const dark = rgb('16181b');
  const gloveColor = (side) => (side === 1 ? red : blue);
  const trimColor = (side) => (side === 1 ? redTrim : blueTrim);

  // Reach is clamped rather than lengthening limbs. The pole specifies which
  // way the elbow/knee bends, in *world space*, not a painted 2D silhouette.
  function limbIK(root, target, l1, l2, pole) {
    const dir = unit(sub(target, root));
    const len = clamp(norm(sub(target, root)), Math.abs(l1 - l2) + 0.012, l1 + l2 - 0.008);
    const d = (l1 * l1 - l2 * l2 + len * len) / (2 * len);
    const p = unit(reject(pole, dir));
    const joint = add(add(root, mul(dir, d)), mul(p, Math.sqrt(Math.max(0, l1 * l1 - d * d))));
    return [joint, add(root, mul(dir, len))];
  }

  const ease = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  // Distinct preparation, delivery and recovery. The impact pose remains at
  // progress=1 for the step selector; progress=2 always recovers to guard.
  // Recovery does not simply rewind the wind-up.
  function pose(move, progress) {
    progress = clamp(progress, 0, 2);
    const delivering = progress <= 1;
    const a = ease(delivering ? progress : 2 - progress);
    const body = move.startsWith('body-');
    const side = /rear|cross/.test(move) ? -1 : 1;
    const straight = /jab|cross/.test(move),
      hook = /hook/.test(move),
      upper = /uppercut/.test(move);
    const elbow = /elbow/.test(move),
      kick = /kick/.test(move),
      knee = /knee/.test(move);
    const feint = move === 'feint',
      slip = move === 'slip',
      roll = move === 'roll',
      pull = move === 'pull';
    const stanceSetup = move === 'stance' ? 1 - ease(progress) : 0;
    const bent = hook || upper || elbow;
    const swinging = kick || knee;
    // Small knee/hip load precedes the shoulder and wrist. Keep a short
    // preparation rather than drawing the fist back behind the body.
    const loadTime = upper ? 0.34 : swinging ? 0.42 : 0.26;
    const load = delivering
      ? ease(progress / loadTime) * (1 - ease((progress - loadTime) / (1 - loadTime)))
      : 0;
    const driveStart = body ? 0.24 : 0.12;
    const drive = delivering
      ? ease((progress - driveStart) / (1 - driveStart))
      : ease(2 - progress);
    const hips = delivering ? ease((progress - 0.04) / 0.83) : ease(2 - progress);
    const chamber = delivering ? ease(progress / loadTime) : 1;
    const release = delivering ? ease((progress - loadTime) / (1 - loadTime)) : 1;
    const recovery = delivering ? 0 : ease(progress - 1);
    let yaw = 38,
      hipYaw = 27;
    const pelvis = [-0.045, 0.875, 0],
      chest = [0.055, 1.385, 0],
      head = [0.147, 1.577, 0];
    const leftAnkle = [0.28, 0.092, 0.165],
      rightAnkle = [-0.295, 0.123, -0.155];
    let rearHeel = 0.23,
      leadHeel = 0.025;
    const down = (amount) => {
      pelvis[1] -= amount;
      chest[1] -= amount;
      head[1] -= amount;
    };
    const shift = (vec, factor = 1) => {
      for (let j = 0; j < 3; j++) {
        pelvis[j] += vec[j] * factor * 0.6;
        chest[j] += vec[j] * factor;
        head[j] += vec[j] * factor;
      }
    };
    if (move === 'stance') {
      down(0.005 * stanceSetup + 0.05 * a);
      chest[0] -= 0.025 * stanceSetup;
      head[0] -= 0.055 * stanceSetup;
    }
    if (body) down(0.2 * (delivering ? ease(progress / 0.55) : 1 - recovery) + 0.025 * load);
    if (straight || bent || feint) {
      const endYaw = feint
        ? 48
        : straight
          ? side === 1
            ? 60
            : -38
          : hook
            ? side === 1
              ? 76
              : -55
            : elbow
              ? side === 1
                ? 69
                : -48
              : side === 1
                ? 61
                : -36;
      const endHip = feint
        ? 32
        : straight
          ? side === 1
            ? 39
            : -32
          : side === 1
            ? hook || elbow
              ? 58
              : 48
            : -39;
      yaw += (endYaw - yaw) * drive - (bent ? side * 12 * load : 0);
      hipYaw += (endHip - hipYaw) * hips - (bent ? side * 9 * load : 0);
      // Lead hooks transfer toward the rear foot; rear punches transfer toward
      // the front. Both feet stay beneath the boxer throughout.
      const weight = hook || elbow ? (side === 1 ? -0.075 : 0.105) : side === 1 ? 0.04 : 0.11;
      shift([weight, 0, side * -0.025], drive);
      if (bent) shift([side === 1 ? 0.04 : -0.045, 0, side * 0.035], load);
      if (upper) {
        down(0.09 * load);
        down(-0.027 * drive);
      } else if (bent && !body) down(0.035 * load);
      if (side === -1) rearHeel += 0.32 * hips;
      else if (bent) leadHeel += 0.25 * hips;
    }
    if (slip) {
      down(0.05 * a);
      shift([0.015, 0, 0.19], a);
      head[2] += 0.035 * a;
      yaw += 18 * a;
      hipYaw += 10 * a;
    }
    if (roll) {
      // Travel under the punch, not just straight down and up. Finish on the
      // opposite side before re-centering into the reusable neutral guard.
      const dip = Math.sin((Math.PI * progress) / 2) ** 2;
      const lateral = delivering
        ? 0.13 * Math.sin(Math.PI * progress) - 0.075 * ease(progress)
        : -0.075 * (1 - recovery) - 0.13 * Math.sin(Math.PI * (progress - 1));
      down(0.25 * dip);
      shift([0.01, 0, lateral], 1);
      yaw += 100 * lateral;
      hipYaw += 50 * lateral;
    }
    if (pull) {
      shift([-0.19, 0, -0.015], a);
      pelvis[0] -= 0.035 * a;
      down(0.035 * a);
      yaw -= 8 * a;
    }
    if (swinging) {
      // Shift onto the support leg first; lift the bent knee, rotate the
      // pelvis and support foot, extend only in a round kick, then rechamber.
      const support = side === 1 ? rightAnkle : leftAnkle;
      const attack = side === 1 ? leftAnkle : rightAnkle;
      const grounded = delivering ? ease(progress / 0.34) : 1 - ease((progress - 1.66) / 0.34);
      const delta = mul(sub([support[0] + 0.035, pelvis[1], support[2]], pelvis), grounded * 0.9);
      for (let j = 0; j < 3; j++) {
        pelvis[j] += delta[j];
        chest[j] += delta[j];
        head[j] += delta[j];
      }
      chest[0] -= 0.09 * grounded;
      head[0] -= 0.07 * grounded;
      const turn = kick ? (side === 1 ? 78 : -75) : side === 1 ? 49 : -32;
      yaw += (turn - yaw) * drive;
      hipYaw += (turn - hipYaw) * hips;
      const lifted = kick
        ? [pelvis[0] + 0.74, pelvis[1] + 0.2, pelvis[2] - side * 0.23]
        : [pelvis[0] + 0.21, pelvis[1] - 0.22, pelvis[2] + side * 0.08];
      const chambered = [
        pelvis[0] + 0.08,
        pelvis[1] - 0.32,
        pelvis[2] + side * (kick ? 0.3 : 0.18),
      ];
      const rise = delivering ? chamber : 1 - ease((progress - 1.58) / 0.42);
      const extend = delivering ? release : 1 - ease((progress - 1) / 0.58);
      const target = lerp(attack, lerp(chambered, lifted, extend), rise);
      attack.splice(0, 3, ...target);
      if (side === 1) rearHeel += 0.25 * grounded;
      else leadHeel += 0.28 * grounded;
    }
    const chestAxes = yawAxes(rad(yaw)),
      hipAxes = yawAxes(rad(hipYaw));
    const joints = {};
    for (const s of [1, -1]) {
      const letter = s === 1 ? 'L' : 'R';
      const shoulder = add(chest, mul(chestAxes.left, 0.188 * s));
      shoulder[1] += s === side && straight ? 0.025 * a : 0;
      const hip = add(pelvis, mul(hipAxes.left, 0.115 * s));
      let ankle = s === 1 ? leftAnkle : rightAnkle;
      let pole = [1, 0.02, s * 0.15];
      if (swinging && s === side)
        pole = lerp(
          pole,
          kick ? [0.35, 0.88, s * 0.6] : [1, 0.9, s * 0.12],
          delivering ? chamber : 1 - ease((progress - 1.58) / 0.42),
        );
      const [k, f] = limbIK(hip, ankle, 0.416, 0.414, pole);
      ankle = f;
      const guardWrist = add(head, s === 1 ? [0.194, -0.183, 0.158] : [0.08, -0.153, -0.151]);
      let wrist = add(guardWrist, [0.025 * stanceSetup, -0.22 * stanceSetup, 0]),
        elbowPole = [0.16, -1, s * 0.04];
      const guardPalm = [-0.26, -0.03, -s * 0.96];
      let palm = guardPalm;
      if (s === side && (straight || feint || bent)) {
        let target, targetPalm;
        if (straight || feint) {
          target = add(shoulder, [
            feint ? 0.27 : 0.548,
            body ? -0.105 : 0.075,
            -shoulder[2] * 0.65,
          ]);
          targetPalm = feint ? guardPalm : [0, -1, 0];
          wrist = lerp(guardWrist, target, drive);
          palm = unit(lerp(guardPalm, targetPalm, drive));
        } else if (hook) {
          // Outside elbow, compact bent arm; rotation carries the fist around
          // toward the centerline, rather than sliding directly from guard.
          const ready = add(chest, [0.23, body ? -0.15 : 0.09, s * 0.32]);
          target = add(chest, [0.39, body ? -0.14 : 0.1, -s * 0.1]);
          targetPalm = [-1, 0, 0];
          wrist = delivering
            ? lerp(lerp(guardWrist, ready, chamber), target, release)
            : lerp(target, guardWrist, recovery);
          elbowPole = lerp(
            elbowPole,
            [0.32, body ? -0.28 : 0.04, s],
            delivering ? chamber : 1 - recovery,
          );
          palm = unit(
            lerp(guardPalm, targetPalm, delivering ? ease(progress / 0.68) : 1 - recovery),
          );
        } else if (upper) {
          // The hand drops only to the upper torso; the fist then travels up
          // in front of the shoulder, palm in and elbow directly underneath.
          const ready = add(chest, [0.19, -0.16, s * 0.13]);
          target = add(head, [0.32, -0.135, s * 0.055]);
          targetPalm = [-1, 0, 0];
          wrist = delivering
            ? lerp(lerp(guardWrist, ready, chamber), target, release)
            : lerp(target, guardWrist, recovery);
          elbowPole = lerp(elbowPole, [0.05, -1, s * 0.06], drive);
          palm = unit(lerp(guardPalm, targetPalm, delivering ? chamber : 1 - recovery));
        } else {
          // Fold the forearm across the chest and carry the elbow horizontally
          // through the target with the rotating hips and shoulder.
          const ready = add(head, [0.11, -0.16, s * 0.22]);
          target = add(head, [0.12, -0.12, -s * 0.075]);
          targetPalm = [-0.8, -0.1, -s * 0.6];
          wrist = delivering
            ? lerp(lerp(guardWrist, ready, chamber), target, release)
            : lerp(target, guardWrist, recovery);
          elbowPole = lerp(elbowPole, [0.95, 0.3, s * 0.3], drive);
          palm = unit(lerp(guardPalm, targetPalm, drive));
        }
      }
      const [e, w] = limbIK(shoulder, wrist, 0.292, 0.264, elbowPole);
      const long = unit(sub(w, e));
      // A physical glove frame: identical handedness math for all techniques.
      // A left palm-down hand pointing forward (+X) has thumb -Z; a right
      // hand has +Z. Palm-in hooks put the thumb up on BOTH hands.
      const palmNormal = unit(reject(palm, long));
      const thumb = mul(unit(cross(long, palmNormal)), s);
      joints[letter] = {
        s,
        shoulder,
        hip,
        knee: k,
        ankle,
        elbow: e,
        wrist: w,
        long,
        palm: palmNormal,
        thumb,
        heel: s === 1 ? leadHeel : rearHeel,
        footYaw: rad(
          s === 1
            ? 10 + (side === 1 && bent ? -58 * hips : 0) + (s !== side && kick ? 112 * drive : 0)
            : 38 +
                (side === -1 && (straight || bent || swinging) ? -32 * hips : 0) +
                (s !== side && kick ? 92 * drive : 0),
        ),
      };
    }
    return {
      pelvis,
      chest,
      head,
      chestAxes,
      hipAxes,
      joints,
      bare: kick || knee,
      a,
      stanceSetup,
      side,
      kick,
      knee,
    };
  }

  // Smooth shaded lofts. Unlike capsules layered on one another, an arm or
  // lower leg is a continuous closed surface through the elbow/knee. Normals
  // are calculated on the surface so no visible joints/rectangular pieces.
  class Model {
    constructor(quality = 1) {
      this.quality = quality;
      this.vertices = [];
    }
    vertex(p, n, color) {
      this.vertices.push(...p, ...n, ...color);
    }
    loft(rings, sides = 22) {
      sides = Math.max(12, 2 * Math.round((sides * this.quality) / 2));
      const positions = rings.map(({ center, u, v, ru, rv }) =>
        Array.from({ length: sides }, (_, j) => {
          const ang = (j * 2 * Math.PI) / sides;
          return add(center, add(mul(u, ru * Math.cos(ang)), mul(v, rv * Math.sin(ang))));
        }),
      );
      const verts = positions.map((row, i) =>
        row.map((p, j) => {
          const tangent = sub(
            positions[Math.min(i + 1, positions.length - 1)][j],
            positions[Math.max(i - 1, 0)][j],
          );
          const around = sub(row[(j + 1) % sides], row[(j + sides - 1) % sides]);
          let normal = unit(cross(around, tangent));
          if (dot(normal, sub(p, rings[i].center)) < 0) normal = mul(normal, -1);
          const color =
            typeof rings[i].color === 'function'
              ? rings[i].color((j * 2 * Math.PI) / sides)
              : rings[i].color;
          return [p, normal, color];
        }),
      );
      for (let i = 0; i < rings.length - 1; i++)
        for (let j = 0; j < sides; j++) {
          const k = (j + 1) % sides;
          for (const v of [
            verts[i][j],
            verts[i + 1][j],
            verts[i + 1][k],
            verts[i][j],
            verts[i + 1][k],
            verts[i][k],
          ])
            this.vertex(...v);
        }
    }

    smoothLoft(rings, sides = 32, subdivisions = 3) {
      subdivisions = Math.max(2, Math.round(subdivisions * this.quality));
      const out = [];
      const curve = (a, b, c, d, t) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t * t +
          (-a + 3 * b - 3 * c + d) * t * t * t);
      for (let i = 0; i < rings.length - 1; i++) {
        const a = rings[Math.max(0, i - 1)],
          b = rings[i],
          c = rings[i + 1],
          d = rings[Math.min(rings.length - 1, i + 2)];
        for (let j = 0; j < subdivisions; j++) {
          const t = j / subdivisions;
          out.push({
            center: b.center.map((v, k) => curve(a.center[k], v, c.center[k], d.center[k], t)),
            u: unit(lerp(b.u, c.u, t)),
            v: unit(lerp(b.v, c.v, t)),
            ru: Math.max(0.0001, curve(a.ru, b.ru, c.ru, d.ru, t)),
            rv: Math.max(0.0001, curve(a.rv, b.rv, c.rv, d.rv, t)),
            color: lerp(b.color, c.color, t),
          });
        }
      }
      out.push(rings.at(-1));
      this.loft(out, sides);
    }
    ellipsoid(center, u, v, w, ru, rv, rw, color, sides = 24, layers = 16) {
      layers = Math.max(6, Math.round(layers * this.quality));
      const rings = Array.from({ length: layers + 1 }, (_, i) => {
        const ang = -Math.PI / 2 + (Math.PI * i) / layers;
        return {
          center: add(center, mul(w, rw * Math.sin(ang))),
          u,
          v,
          ru: Math.max(0.00015, ru * Math.cos(ang)),
          rv: Math.max(0.00015, rv * Math.cos(ang)),
          color,
        };
      });
      this.loft(rings, sides);
    }
    // Variable-radius sweep through a piecewise anatomical centerline,
    // interpolating ring frames along the curve.
    tube(points, ref, sides = 22) {
      const rings = points.map((p, i) => {
        const tangent = unit(
          sub(points[Math.min(i + 1, points.length - 1)][0], points[Math.max(i - 1, 0)][0]),
        );
        let u = unit(reject(ref, tangent));
        if (norm(u) < 0.5) u = unit(reject(FWD, tangent));
        return { center: p[0], u, v: unit(cross(tangent, u)), ru: p[1], rv: p[2], color: p[3] };
      });
      this.loft(rings, sides);
    }
  }
  const spec = (center, u, v, ru, rv, color) => ({ center, u, v, ru, rv, color });

  function torso(mesh, p) {
    const { pelvis, chest, chestAxes, hipAxes } = p;
    const center = (t) => lerp(pelvis, chest, t);
    const axes = (t) => {
      const u = unit(lerp(hipAxes.left, chestAxes.left, clamp(t, 0, 1)));
      const vertical = unit(sub(chest, pelvis));
      return [unit(reject(u, vertical)), unit(cross(vertical, u))];
    };
    const ring = (t, w, d, color) => spec(center(t), ...axes(t), w, d, color);
    // Pelvic volume and a single wraparound singlet, tapered through the waist,
    // wide at rib cage, sloping smoothly across trapezius toward the neck.
    mesh.loft(
      [
        ring(-0.18, 0.015, 0.018, shorts),
        ring(-0.13, 0.14, 0.105, shorts),
        ring(-0.04, 0.162, 0.112, shorts),
        ring(0.065, 0.158, 0.111, band),
        ring(0.12, 0.148, 0.103, band),
        ring(0.15, 0.144, 0.101, trimColor(1)),
        ring(0.17, 0.144, 0.101, cloth),
        ring(0.26, 0.138, 0.098, cloth),
        ring(0.42, 0.146, 0.104, cloth),
        ring(0.6, 0.177, 0.114, cloth),
        ring(0.76, 0.202, 0.121, cloth),
        ring(0.91, 0.2, 0.111, cloth),
        ring(1.01, 0.176, 0.091, (theta) => (Math.abs(Math.cos(theta)) > 0.74 ? skin : cloth)),
        ring(1.075, 0.125, 0.077, cloth),
        ring(1.11, 0.074, 0.064, skin),
        ring(1.13, 0.058, 0.052, skin),
      ],
      40,
    );
    // Neck rises forward into a tucked chin, with broad trapezius base.
    const neckBase = center(1.04),
      neckTop = add(p.head, [-0.023, -0.087, 0]);
    mesh.tube(
      [
        [neckBase, 0.074, 0.073, skinDark],
        [lerp(neckBase, neckTop, 0.4), 0.064, 0.06, skin],
        [neckTop, 0.055, 0.05, skin],
      ],
      chestAxes.left,
      26,
    );
  }

  function arm(mesh, j) {
    const { shoulder: s, elbow: e, wrist: w } = j;
    const up = unit(sub(e, s)),
      fore = unit(sub(w, e));
    const ref = unit(cross(up, fore));
    const center = (t) => lerp(s, e, t),
      lower = (t) => lerp(e, w, t);
    // Deltoid, biceps, taper to elbow, brachioradialis and wrist. Joined
    // geometry follows both bones with a rounded bend and consistent skin.
    mesh.tube(
      [
        [add(s, mul(up, -0.046)), 0.024, 0.025, skin],
        [add(s, mul(up, -0.023)), 0.064, 0.06, skin],
        [center(0.08), 0.071, 0.068, skin],
        [center(0.2), 0.065, 0.062, skin],
        [center(0.39), 0.056, 0.063, skin],
        [center(0.6), 0.049, 0.057, skin],
        [center(0.8), 0.04, 0.045, skin],
        [center(0.92), 0.036, 0.037, skin],
        [e, 0.036, 0.037, skinDark],
        [lower(0.09), 0.041, 0.043, skin],
        [lower(0.2), 0.044, 0.047, skin],
        [lower(0.34), 0.041, 0.044, skin],
        [lower(0.58), 0.034, 0.036, skin],
        [lower(0.8), 0.028, 0.029, skin],
        [w, 0.025, 0.025, skin],
      ],
      ref,
      28,
    );
    glove(mesh, w, j.long, j.palm, j.thumb, j.s);
  }

  // Glove geometry is shared between the model and instructional close-ups:
  // a padded knuckle compartment, cuff and wrapping thumb on the true palm
  // side. The thumb cannot teleport sides when a hand becomes occluded.
  function glove(mesh, wrist, long, palm, thumb, side, scale = 1) {
    const color = gloveColor(side);
    const frame = (x, y, z) =>
      add(wrist, add(mul(long, x * scale), add(mul(thumb, y * scale), mul(palm, z * scale))));
    const ring = (x, wide, depth, shift, c) =>
      spec(frame(x, 0, shift), thumb, palm, wide * scale, depth * scale, c);
    mesh.smoothLoft(
      [
        ring(-0.055, 0.032, 0.031, 0, dark),
        ring(-0.05, 0.046, 0.039, 0, color),
        ring(-0.039, 0.048, 0.042, 0, color),
        ring(-0.036, 0.048, 0.042, 0, band),
        ring(-0.02, 0.047, 0.042, 0, band),
        ring(-0.017, 0.047, 0.042, 0, color),
        ring(-0.009, 0.049, 0.043, 0, color),
        ring(0.003, 0.048, 0.042, 0, color),
        ring(0.02, 0.057, 0.046, -0.004, color),
        ring(0.047, 0.067, 0.057, -0.008, color),
        ring(0.08, 0.068, 0.061, -0.01, color),
        ring(0.108, 0.064, 0.057, -0.009, color),
        ring(0.135, 0.051, 0.047, -0.004, color),
        ring(0.149, 0.032, 0.031, -0.001, color),
        ring(0.156, 0.002, 0.002, 0, color),
      ],
      36,
      3,
    );
    // Palm patch and cuff closure sit on the palm, not the knuckle surface.
    mesh.ellipsoid(
      frame(0.047, 0, 0.039),
      long,
      thumb,
      palm,
      0.071 * scale,
      0.047 * scale,
      0.016 * scale,
      lerp(color, dark, 0.72),
      28,
      10,
    );
    mesh.ellipsoid(
      frame(-0.03, 0, 0.04),
      long,
      thumb,
      palm,
      0.022 * scale,
      0.036 * scale,
      0.005 * scale,
      dark,
      20,
      10,
    );
    // Attached curved thumb originates at thumb-side wrist and nestles
    // alongside the palm. The geometry is mirrored only by hand chiral frame.
    mesh.tube(
      [
        [frame(-0.003, 0.032, 0.01), 0.016 * scale, 0.012 * scale, color],
        [frame(0.015, 0.048, 0.019), 0.025 * scale, 0.023 * scale, color],
        [frame(0.042, 0.06, 0.024), 0.025 * scale, 0.025 * scale, color],
        [frame(0.068, 0.064, 0.027), 0.024 * scale, 0.023 * scale, color],
        [frame(0.091, 0.059, 0.023), 0.02 * scale, 0.02 * scale, color],
        [frame(0.108, 0.045, 0.02), 0.005 * scale, 0.006 * scale, color],
      ],
      palm,
      24,
    );
    // Small muted trim on the wrist, a material seam instead of a painted
    // highlight that could be mistaken for another finger.
    mesh.ellipsoid(
      frame(-0.043, 0, -0.04),
      long,
      thumb,
      palm,
      0.004 * scale,
      0.029 * scale,
      0.002 * scale,
      trimColor(side),
      20,
      8,
    );
  }

  function leg(mesh, j, p) {
    const { hip: h, knee: k, ankle: f, s } = j;
    const thigh = (t) => lerp(h, k, t),
      calf = (t) => lerp(k, f, t);
    const ref = p.hipAxes.left;
    mesh.tube(
      [
        [h, 0.082, 0.092, skin],
        [thigh(0.25), 0.082, 0.09, skin],
        [thigh(0.52), 0.069, 0.075, skin],
        [thigh(0.78), 0.051, 0.055, skin],
        [thigh(0.92), 0.046, 0.047, skin],
        [k, 0.048, 0.05, skin],
        [calf(0.12), 0.047, 0.053, skin],
        [calf(0.3), 0.054, 0.062, skin],
        [calf(0.48), 0.047, 0.055, skin],
        [calf(0.72), 0.035, 0.043, skin],
        [calf(0.9), 0.027, 0.031, skin],
        [f, 0.028, 0.026, skin],
      ],
      ref,
      27,
    );
    const fabric = (theta) =>
      s * Math.cos(theta) > 0.995 ? lerp(trimColor(s), shorts, 0.22) : shorts;
    const axis = unit(sub(k, h));
    mesh.tube(
      [
        [add(h, mul(axis, -0.065)), 0.082, 0.104, shorts],
        [h, 0.103, 0.108, shorts],
        [thigh(0.19), 0.107, 0.11, fabric],
        [thigh(0.39), 0.098, 0.102, fabric],
        [thigh(0.61), 0.091, 0.094, fabric],
        [thigh(0.67), 0.089, 0.092, seam],
        [thigh(0.684), 0.088, 0.091, shorts],
        [thigh(0.69), 0.075, 0.075, shorts],
      ],
      ref,
      32,
    );
    foot(mesh, j, p);
  }

  function foot(mesh, j, p) {
    const { ankle: f, s } = j;
    const lifted = (p.kick || p.knee) && s === p.side && p.a > 0.12;
    let forward = [Math.cos(j.footYaw), 0, s === 1 ? Math.sin(j.footYaw) : -Math.sin(j.footYaw)];
    let heel = j.heel;
    if (lifted) {
      forward = p.kick
        ? unit(lerp(forward, unit(sub(f, j.knee)), p.a))
        : unit(lerp(forward, [0.73, -0.59, 0], p.a));
      heel = 0;
    } else forward = unit(add(forward, [0, -heel * 0.48, 0]));
    const lateral = unit(cross(forward, UP)),
      up = unit(cross(lateral, forward));
    const col = p.bare ? skin : boot;
    const center = add(f, add(mul(forward, 0.039), mul(up, -0.025)));
    if (p.bare) {
      const ring = (x, y, w, h) =>
        spec(add(f, add(mul(forward, x), mul(up, y))), lateral, up, w, h, col);
      mesh.loft(
        [
          ring(-0.059, -0.029, 0.005, 0.005),
          ring(-0.043, -0.033, 0.034, 0.032),
          ring(-0.01, -0.027, 0.038, 0.037),
          ring(0.045, -0.039, 0.041, 0.024),
          ring(0.088, -0.048, 0.051, 0.018),
          ring(0.125, -0.05, 0.047, 0.016),
          ring(0.155, -0.052, 0.021, 0.01),
          ring(0.164, -0.052, 0.002, 0.002),
        ],
        24,
      );
      mesh.ellipsoid(
        add(f, mul(up, 0.004)),
        forward,
        lateral,
        up,
        0.044,
        0.033,
        0.041,
        col,
        22,
        12,
      );
    } else {
      mesh.ellipsoid(center, forward, lateral, up, 0.121, 0.052, 0.047, col, 28, 15);
      mesh.ellipsoid(
        add(f, mul(up, 0.011)),
        forward,
        lateral,
        up,
        0.055,
        0.045,
        0.085,
        col,
        24,
        14,
      );
    }
    if (!p.bare) {
      mesh.ellipsoid(
        add(center, mul(up, -0.027)),
        forward,
        lateral,
        up,
        0.122,
        0.053,
        0.012,
        rgb('818182'),
        26,
        10,
      );
      mesh.ellipsoid(
        add(f, mul(up, 0.062)),
        forward,
        lateral,
        up,
        0.046,
        0.04,
        0.014,
        trimColor(s),
        22,
        10,
      );
      for (let i = 0; i < 4; i++)
        mesh.ellipsoid(
          add(f, add(mul(forward, 0.039 + i * 0.014), mul(up, 0.047 - i * 0.011))),
          forward,
          lateral,
          up,
          0.006,
          0.026,
          0.004,
          seam,
          12,
          6,
        );
    }
  }

  function head(mesh, p) {
    // Adult cranial silhouette; jaw, chin, nasal bridge and ears are volumes,
    // not facial lines stuck on a circle. A slight neck flexion tucks the chin.
    const c = p.head,
      front = unit([1, -0.25 + 0.22 * p.stanceSetup, 0]),
      left = LEFT,
      up = unit(cross(left, front));
    const center = (y, x = 0) => add(c, add(mul(up, y), mul(front, x)));
    const ring = (y, x, w, d, color) => spec(center(y, x), left, front, w, d, color);
    mesh.loft(
      [
        ring(-0.114, 0.028, 0.014, 0.016, skinDark),
        ring(-0.105, 0.022, 0.038, 0.043, skin),
        ring(-0.086, 0.012, 0.057, 0.064, skin),
        ring(-0.067, 0.006, 0.073, 0.077, skin),
        ring(-0.036, 0.002, 0.081, 0.087, skin),
        ring(-0.005, 0, 0.084, 0.092, skin),
        ring(0.028, -0.004, 0.087, 0.09, skin),
        ring(0.055, -0.007, 0.081, 0.085, skin),
        ring(0.082, -0.012, 0.065, 0.071, skin),
        ring(0.104, -0.015, 0.035, 0.036, skin),
        ring(0.111, -0.015, 0.002, 0.002, skin),
      ],
      40,
    );
    // Cropped hair cap, with a higher forehead opening and short nape.
    const hairRings = Array.from({ length: 12 }, (_, i) => {
      const t = i / 11;
      const y = -0.038 + t * 0.151;
      const r = Math.sqrt(Math.max(0.001, 1 - Math.pow((y - 0.021) / 0.093, 2)));
      return ring(y, -0.014, 0.089 * r, 0.094 * r, hair);
    });
    // Hair only behind the facial plane below its hairline. Non-round lower
    // ring centers are shifted back to leave the face and temple exposed.
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      hairRings[i].center = add(hairRings[i].center, mul(front, -0.036 * (1 - t)));
      hairRings[i].rv *= 0.7 + 0.3 * t;
      hairRings[i].ru *= 0.98;
    }
    mesh.loft(hairRings, 36);
    for (const s of [-1, 1]) {
      mesh.ellipsoid(
        add(center(-0.021, -0.009), mul(left, s * 0.084)),
        up,
        front,
        left,
        0.026,
        0.015,
        0.01,
        skinDark,
        20,
        12,
      );
      mesh.ellipsoid(
        add(center(0.012, 0.079), mul(left, s * 0.035)),
        left,
        up,
        front,
        0.019,
        0.006,
        0.007,
        rgb('594637'),
        18,
        9,
      );
      mesh.ellipsoid(
        add(center(0.023, 0.079), mul(left, s * 0.036)),
        left,
        up,
        front,
        0.023,
        0.004,
        0.005,
        hair,
        18,
        8,
      );
    }
    mesh.ellipsoid(center(-0.009, 0.086), up, left, front, 0.026, 0.013, 0.02, skin, 22, 12);
    mesh.ellipsoid(center(-0.031, 0.096), left, up, front, 0.017, 0.012, 0.013, skin, 20, 10);
    mesh.ellipsoid(center(-0.061, 0.075), left, up, front, 0.022, 0.004, 0.005, skinDark, 18, 8);
  }

  function camera(front, oblique = false) {
    const view = unit(
      front
        ? oblique
          ? [0.96, 0.16, -0.24]
          : [0.985, 0.15, -0.07]
        : oblique
          ? [0.2, 0.12, 0.97]
          : [0.12, 0.1, 0.988],
    );
    const right = unit(cross(UP, view)),
      up = unit(cross(view, right));
    return { view, right, up, origin: front ? [160, 233] : [136, 233], scale: 122 };
  }
  const project = (p, cam) => [
    cam.origin[0] + dot(p, cam.right) * cam.scale,
    cam.origin[1] - dot(p, cam.up) * cam.scale,
  ];
  let renderer;
  function makeRenderer() {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error('Technique shader: ' + gl.getShaderInfoLog(shader));
      return shader;
    };
    const vs = compile(
      gl.VERTEX_SHADER,
      `attribute vec3 aPosition,aNormal,aColor;
      uniform vec3 uRight,uUp,uView; uniform vec2 uOrigin; uniform float uScale;
      varying vec3 vNormal,vColor;
      void main(){vec2 p=uOrigin+vec2(dot(aPosition,uRight),-dot(aPosition,uUp))*uScale;
        gl_Position=vec4(p.x/160.0-1.0,1.0-p.y/128.0,-dot(aPosition,uView)*0.45,1.0);
        vNormal=vec3(dot(aNormal,uRight),dot(aNormal,uUp),dot(aNormal,uView));vColor=aColor;}`,
    );
    const fs = compile(
      gl.FRAGMENT_SHADER,
      `precision mediump float; varying vec3 vNormal,vColor;
      void main(){vec3 n=normalize(vNormal);
        float diffuse=max(dot(n,normalize(vec3(-0.55,0.78,0.65))),0.0);
        float fill=max(dot(n,normalize(vec3(0.75,0.16,0.45))),0.0);
        float rim=pow(1.0-max(n.z,0.0),3.0)*max(0.0,n.y*0.35+0.65);
        float shine=pow(max(dot(n,normalize(vec3(-0.22,0.37,1.0))),0.0),35.0);
        vec3 color=vColor*(0.47+diffuse*0.69+fill*0.14)+vec3(0.18,0.19,0.21)*rim+vec3(0.14,0.13,0.12)*shine;
        gl_FragColor=vec4(color,1.0);}`,
    );
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('Technique shader: ' + gl.getProgramInfoLog(program));
    const buffer = gl.createBuffer();
    return { canvas, gl, program, buffer };
  }
  function drawMesh(ctx, model, cam) {
    // Reuse exactly one WebGL surface (mobile browsers limit live contexts).
    // If WebGL is blocked or lost, depth-sort the same geometry in Canvas 2D,
    // never revert to the old stick/rectangle drawings.
    if (renderer === undefined) {
      try {
        renderer = makeRenderer();
      } catch {
        renderer = null;
      }
    }
    const W = Math.min(ctx.canvas.width, model.quality < 1 ? 480 : ctx.canvas.width),
      H = Math.round((W * ctx.canvas.height) / ctx.canvas.width);
    if (renderer && !renderer.gl.isContextLost()) {
      const { gl, canvas, program, buffer } = renderer;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const data = new Float32Array(model.vertices);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      for (const [name, offset] of [
        ['aPosition', 0],
        ['aNormal', 12],
        ['aColor', 24],
      ]) {
        const a = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, offset);
      }
      for (const [name, value] of [
        ['uRight', cam.right],
        ['uUp', cam.up],
        ['uView', cam.view],
      ])
        gl.uniform3fv(gl.getUniformLocation(program, name), value);
      gl.uniform2fv(gl.getUniformLocation(program, 'uOrigin'), cam.origin);
      gl.uniform1f(gl.getUniformLocation(program, 'uScale'), cam.scale);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
      ctx.drawImage(canvas, 0, 0, 320, 256);
      return 'webgl';
    }
    const vertices = model.vertices,
      triangles = [];
    const light = unit(add(add(mul(cam.right, -0.55), mul(cam.up, 0.78)), mul(cam.view, 0.65)));
    for (let i = 0; i < vertices.length; i += 27) {
      const v = [0, 9, 18].map((j) => vertices.slice(i + j, i + j + 9));
      const normal = unit(v.reduce((s, p) => add(s, p.slice(3, 6)), [0, 0, 0]));
      const center = mul(
        v.reduce((s, p) => add(s, p.slice(0, 3)), [0, 0, 0]),
        1 / 3,
      );
      const shade = 0.55 + 0.65 * Math.max(0, dot(normal, light));
      const color = v[0].slice(6).map((c) => Math.round(clamp(c * shade, 0, 1) * 255));
      triangles.push({
        z: dot(center, cam.view),
        p: v.map((point) => project(point.slice(0, 3), cam)),
        color: 'rgb(' + color.join(',') + ')',
      });
    }
    triangles.sort((a, b) => a.z - b.z);
    ctx.lineWidth = 0.38;
    for (const tri of triangles) {
      ctx.fillStyle = ctx.strokeStyle = tri.color;
      ctx.beginPath();
      ctx.moveTo(...tri.p[0]);
      ctx.lineTo(...tri.p[1]);
      ctx.lineTo(...tri.p[2]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return 'canvas';
  }

  const isFront = (move) => /hook|elbow|slip|roll/.test(move);
  function draw(ctx, move, progress) {
    const p = pose(move, progress),
      cam = camera(isFront(move), /hook|elbow|kick/.test(move)),
      model = new Model(Number.isInteger(progress) ? 1 : 0.64);
    torso(model, p);
    head(model, p);
    for (const j of Object.values(p.joints)) {
      leg(model, j, p);
      arm(model, j);
    }
    const floor = project([p.pelvis[0], 0, 0], cam);
    // Elliptical contact shadow directly below the support base.
    ctx.save();
    ctx.translate(...floor);
    ctx.scale(1, 0.14);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 66);
    g.addColorStop(0, '#0009');
    g.addColorStop(1, '#0000');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return drawMesh(ctx, model, cam);
  }
  function points(move, progress) {
    const p = pose(move, progress),
      cam = camera(isFront(move), /hook|elbow|kick/.test(move)),
      map = { head: project(p.head, cam) };
    for (const [s, j] of Object.entries(p.joints)) {
      map['hand' + s] = project(add(j.wrist, mul(j.long, 0.105)), cam);
      map['elbow' + s] = project(j.elbow, cam);
      map['knee' + s] = project(j.knee, cam);
      map['ankle' + s] = project(j.ankle, cam);
    }
    return map;
  }
  function drawGrip(ctx, type, side, stance) {
    const s = side === 'L' ? 1 : -1,
      hook = type === 'hook',
      straight = type === 'straight';
    // Screen-oriented camera projections of physical left/right gloves.
    // In a top view looking along the fingers, left thumb is on the right;
    // in a palm view looking at one's own upright glove it is on the left.
    const hand = stance === 'southpaw' ? -s : s;
    const long = hook ? [hand, 0, 0] : UP;
    const palm = straight ? [0, 0, -1] : [0, 0, 1];
    const thumb = hook ? UP : [(straight ? 1 : -1) * hand, 0, 0];
    const cam = {
      view: [0, 0, 1],
      right: [1, 0, 0],
      up: UP,
      origin: hook ? [160 - 49 * hand, 132] : [160, 158],
      scale: 610,
    };
    const model = new Model(),
      origin = [0, 0, 0];
    const at = (x, y, z) => add(mul(long, x), add(mul(thumb, y), mul(palm, z)));
    model.tube(
      [
        [at(-0.159, 0, 0), 0.042, 0.035, skin],
        [at(-0.153, 0, 0), 0.044, 0.036, skin],
        [at(-0.09, 0, 0), 0.033, 0.03, skin],
        [origin, 0.025, 0.025, skin],
      ],
      thumb,
      30,
    );
    glove(model, origin, long, palm, thumb, s);
    const mode = drawMesh(ctx, model, cam);
    const anchor = (x, y, z = 0) => project(at(x, y, z), cam);
    return {
      mode,
      thumb: anchor(0.068, 0.083, 0.025),
      knuckle: anchor(0.141, 0, 0),
      palm: anchor(0.068, 0, 0.05),
      wrist: anchor(hook ? -0.02 : -0.055, 0, 0),
      hook,
      hand,
    };
  }
  window.CornerworkTechniqueAthlete = { draw, points, pose, drawGrip };
})();
