/** Where everything sits on the controller, from its middle. scripts/controller.mjs draws it from these, and Controller.tsx finds what was pressed. */
export const spots = {
  ls: [-206, -48], rs: [100, 28],
  a: [206, -6], b: [248, -48], x: [164, -48], y: [206, -90],
  cross: [-100, 28], up: [-100, -2], down: [-100, 58], left: [-130, 28], right: [-70, 28],
  back: [-50, -62], start: [50, -62],
  lb: [-208, -128], rb: [208, -128], lt: [-226, -152], rt: [226, -152],
} satisfies Record<string, [x: number, y: number]>
