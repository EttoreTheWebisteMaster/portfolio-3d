// A pure sine, 1.5 cycles across the 34-unit box: it starts and ends on the
// midline and mirrors around the centre. Drawn one period beyond each edge so
// the CSS translate by one period (68/3) loops seamlessly.
const PERIOD = 68 / 3;
const MID = 14;
export const POINTS = Array.from({ length: 160 }, (_, i) => {
  const x = -PERIOD + i * 0.5;
  const y = MID - 8 * Math.sin((2 * Math.PI * x) / PERIOD);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}).join(" ");
