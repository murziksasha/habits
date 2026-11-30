import type { CircuitDocument } from "@eduforge/shared";
import type { Exercise } from "../types.js";
import { createCircuitLab } from "./helpers.js";

function schematic(components: CircuitDocument["components"], wires: CircuitDocument["wires"]): CircuitDocument {
  return { version: 2, mode: "schematic", junctions: [], components, wires };
}

function part(
  id: string,
  type: string,
  value: string,
  x: number,
  y: number,
  nodes: string[] = [],
  properties?: CircuitDocument["components"][number]["properties"],
): CircuitDocument["components"][number] {
  return { id, type, value, x, y, rotation: 0, nodes, ...(properties ? { properties } : {}) };
}

function wire(
  id: string,
  a: string,
  ap: string,
  b: string,
  bp: string,
  net: string,
): CircuitDocument["wires"][number] {
  return { id, from: { componentId: a, pin: ap }, to: { componentId: b, pin: bp }, net };
}

function currentCriterion(target: number, labelUk: string, labelEn: string) {
  return {
    type: "branch_current" as const,
    source: "V1",
    target,
    absTolerance: Math.max(1e-6, Math.abs(target) * 0.02),
    relTolerance: 0.02,
    measure: "magnitude" as const,
    labelUk,
    labelEn,
  };
}

/** One ideal source and one resistor. The server checks the source current. */
export function resistiveSourceLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vin: number,
  resistance: number,
): Exercise {
  const current = vin / resistance;
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", String(vin), 40, 40, ["in", "0"]),
        part("R1", "resistor", String(resistance), 200, 40, ["in", "0"]),
        part("GND", "ground", "", 40, 160),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "V1", "2", "0"),
        wire("w3", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [currentCriterion(current, "Струм джерела", "Source current")],
    explanationUk: "Струм одного омічного резистора дорівнює U/R. Джерело ідеальне, опір сталий.",
    explanationEn: "The current of one ohmic resistor is U/R. The source is ideal and the resistance is constant.",
  });
}

/** Three series resistors. Node out is the top of the bottom resistor. */
export function seriesTripleLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vin: number,
  r1: number,
  r2: number,
  r3: number,
): Exercise {
  const vout = (vin * r3) / (r1 + r2 + r3);
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", String(vin), 40, 40, ["in", "0"]),
        part("R1", "resistor", String(r1), 160, 40, ["in", "mid"]),
        part("R2", "resistor", String(r2), 280, 40, ["mid", "out"]),
        part("R3", "resistor", String(r3), 400, 80, ["out", "0"]),
        part("GND", "ground", "", 40, 180),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "R2", "1", "mid"),
        wire("w3", "R2", "2", "R3", "1", "out"),
        wire("w4", "R3", "2", "V1", "2", "0"),
        wire("w5", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [
      {
        type: "node_voltage",
        node: "out",
        target: vout,
        absTolerance: Math.max(0.02, Math.abs(vout) * 0.02),
        relTolerance: 0.02,
        measure: "signed",
        labelUk: "Напруга на нижньому резисторі",
        labelEn: "Voltage on the bottom resistor",
      },
    ],
    explanationUk: "У одному контурі напруга ділиться пропорційно опорам. На нижньому резисторі Vin·R3/(R1+R2+R3).",
    explanationEn: "In one loop the voltage shares in proportion to resistance. The bottom resistor has Vin·R3/(R1+R2+R3).",
  });
}

/** Two resistors across one source. The server checks the total source current. */
export function parallelPairLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vin: number,
  r1: number,
  r2: number,
): Exercise {
  const current = vin / r1 + vin / r2;
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", String(vin), 40, 40, ["in", "0"]),
        part("R1", "resistor", String(r1), 180, 40, ["in", "0"]),
        part("R2", "resistor", String(r2), 300, 40, ["in", "0"]),
        part("GND", "ground", "", 40, 180),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "1", "R2", "1", "in"),
        wire("w3", "R1", "2", "V1", "2", "0"),
        wire("w4", "R2", "2", "V1", "2", "0"),
        wire("w5", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [currentCriterion(current, "Сумарний струм двох гілок", "Total current of the two branches")],
    explanationUk: "Гілки додають струми при спільній напрузі. Сума U/R1 і U/R2 є струмом джерела.",
    explanationEn: "The branches add their currents at one voltage. U/R1 plus U/R2 is the source current.",
  });
}

/**
 * A loaded divider that is not the 6 V / 1800 Ω worked example.
 * 12 V, 4 kΩ, 4 kΩ, and a 4 kΩ load: the lower arm in parallel is 2 kΩ, so out is 4 V.
 */
export function loadedDividerLab(id: string, promptUk: string, promptEn: string): Exercise {
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", "12", 40, 40, ["in", "0"]),
        part("R1", "resistor", "4000", 160, 40, ["in", "out"]),
        part("R2", "resistor", "4000", 280, 80, ["out", "0"]),
        part("RL", "resistor", "4000", 280, 160, ["out", "0"]),
        part("GND", "ground", "", 40, 200),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "R2", "1", "out"),
        wire("w3", "R2", "1", "RL", "1", "out"),
        wire("w4", "R2", "2", "V1", "2", "0"),
        wire("w5", "RL", "2", "V1", "2", "0"),
        wire("w6", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [
      {
        type: "node_voltage",
        node: "out",
        target: 4,
        absTolerance: 0.08,
        relTolerance: 0.02,
        measure: "signed",
        labelUk: "Напруга навантаженого дільника",
        labelEn: "Loaded divider voltage",
      },
    ],
    constraints: {
      canAddComponents: false,
      canRemoveComponents: false,
      canChangeValues: false,
      allowedComponentTypes: ["dc_voltage", "resistor", "ground"],
    },
    rejectOutputSubstitution: true,
    explanationUk:
      "Нижнє плече 4 кОм паралельно з 4 кОм дає 2 кОм. Вихід 12·2/(4+2) = 4 В. Це не приклад 6 В і 1800 Ом. Межа: сталі омічні опори й ідеальне джерело, без опору вольтметра.",
    explanationEn:
      "The 4 kΩ lower arm in parallel with 4 kΩ is 2 kΩ. The output is 12·2/(4+2) = 4 V. This is not the 6 V and 1800 ohm example. Limit: constant ohmic resistances and an ideal source, with no voltmeter resistance.",
  });
}

/**
 * The starter equivalent uses the wrong series resistance. Only RTH may change.
 * 6 V, 1200 Ω and 1800 Ω produce 3.6 V. 500 Ω does not.
 */
export function fixEquivalentLab(id: string, promptUk: string, promptEn: string): Exercise {
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("VTH", "dc_voltage", "6", 40, 40, ["src", "0"]),
        part("RTH", "resistor", "500", 180, 40, ["src", "out"]),
        part("RL", "resistor", "1800", 320, 120, ["out", "0"]),
        part("GND", "ground", "", 40, 200),
      ],
      [
        wire("w1", "VTH", "1", "RTH", "1", "src"),
        wire("w2", "RTH", "2", "RL", "1", "out"),
        wire("w3", "RL", "2", "VTH", "2", "0"),
        wire("w4", "VTH", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [
      {
        type: "node_voltage",
        node: "out",
        target: 3.6,
        absTolerance: 0.05,
        relTolerance: 0.02,
        measure: "signed",
        labelUk: "Напруга на 1800 Ом",
        labelEn: "Voltage on 1800 ohm",
      },
    ],
    constraints: {
      canAddComponents: false,
      canRemoveComponents: false,
      canChangeValues: false,
      editableComponentIds: ["RTH"],
      allowedComponentTypes: ["dc_voltage", "resistor", "ground"],
    },
    rejectOutputSubstitution: true,
    explanationUk:
      "Щоб на 1800 Ом було 3,6 В від 6 В, RTH має бути 1200 Ом: 6·1800/3000 = 3,6. Стартові 500 Ом дають іншу напругу. Межа: один лінійний резистивний еквівалент на постійному струмі, не стабілізатор.",
    explanationEn:
      "For 3.6 V on 1800 ohm from 6 V, RTH must be 1200 ohm: 6·1800/3000 = 3.6. The starting 500 ohm gives a different voltage. Limit: one linear resistive equivalent at DC, not a regulator.",
  });
}

const CHARGE_AT_TAU = 12 * (1 - Math.exp(-1));
const CHARGE_AT_HALF_TAU = 12 * (1 - Math.exp(-0.5));

/**
 * Predict a 12 V, 1 kΩ, 1 µF charge near 1 ms, then the server doubles C.
 * The window is the end of the millisecond, not the final 12 V.
 */
export function rcChargeLab(id: string, promptUk: string, promptEn: string): Exercise {
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", "12", 40, 40, ["in", "0"]),
        part("R1", "resistor", "1000", 180, 40, ["in", "out"]),
        part("C1", "capacitor", "1e-6", 320, 120, ["out", "0"]),
        part("GND", "ground", "", 40, 200),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "C1", "1", "out"),
        wire("w3", "C1", "2", "V1", "2", "0"),
        wire("w4", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "tran", tran: { tStep: 5e-5, tStop: 1e-3, uic: true } },
    criteria: [
      {
        type: "node_voltage",
        node: "out",
        target: CHARGE_AT_TAU,
        absTolerance: 0.45,
        relTolerance: 0.05,
        measure: "signed",
        window: { from: 9.5e-4, to: 1e-3 },
        labelUk: "Напруга близько однієї τ",
        labelEn: "Voltage near one time constant",
      },
    ],
    scenarios: [
      {
        id: "double-c",
        overrides: { C1: "2e-6" },
        criteria: [
          {
            type: "node_voltage",
            node: "out",
            target: CHARGE_AT_HALF_TAU,
            absTolerance: 0.45,
            relTolerance: 0.05,
            measure: "signed",
            window: { from: 9.5e-4, to: 1e-3 },
            labelUk: "Напруга, коли ємність подвоєно",
            labelEn: "Voltage after the capacitance is doubled",
          },
        ],
      },
    ],
    constraints: {
      canAddComponents: false,
      canRemoveComponents: false,
      canChangeValues: false,
      allowedComponentTypes: ["dc_voltage", "resistor", "capacitor", "ground"],
    },
    rejectOutputSubstitution: true,
    explanationUk:
      "τ = 1 мс, тож біля 1 мс напруга близька до 12·(1−e^{−1}). Подвійна ємність робить ту саму мить половиною τ. Межа: коло першого порядку, ідеальне джерело, нуль на конденсаторі в мить нуль. Це не кінцеві 12 В і не приклад на 5 В.",
    explanationEn:
      "τ is 1 ms, so near 1 ms the voltage is close to 12·(1−e^{−1}). Doubling the capacitance makes that same instant half a time constant. Limit: a first-order circuit, an ideal source, and zero capacitor voltage at time zero. This is not the final 12 V and not the 5 V example.",
  });
}

function nodeCriterion(
  node: string,
  target: number,
  labelUk: string,
  labelEn: string,
  measure: "signed" | "magnitude" = "signed",
) {
  return {
    type: "node_voltage" as const,
    node,
    target,
    absTolerance: Math.max(0.02, Math.abs(target) * 0.02),
    relTolerance: 0.02,
    measure,
    labelUk,
    labelEn,
  };
}

/**
 * One node, two ideal sources, and three equal resistors to those sources and to ground.
 * The node voltage is (v1 + v2) / 3.
 */
export function nodalJoinLab(
  id: string,
  promptUk: string,
  promptEn: string,
  v1: number,
  v2: number,
  resistance: number,
): Exercise {
  const vout = (v1 + v2) / 3;
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", String(v1), 40, 20, ["hi", "0"]),
        part("V2", "dc_voltage", String(v2), 40, 140, ["lo", "0"]),
        part("R1", "resistor", String(resistance), 180, 20, ["hi", "out"]),
        part("R2", "resistor", String(resistance), 180, 140, ["lo", "out"]),
        part("R3", "resistor", String(resistance), 320, 80, ["out", "0"]),
        part("GND", "ground", "", 40, 220, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "hi"),
        wire("w2", "R1", "2", "R3", "1", "out"),
        wire("w3", "R2", "2", "R3", "1", "out"),
        wire("w4", "V2", "1", "R2", "1", "lo"),
        wire("w5", "R3", "2", "V1", "2", "0"),
        wire("w6", "V2", "2", "V1", "2", "0"),
        wire("w7", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [nodeCriterion("out", vout, "Напруга вузла", "Node voltage")],
    explanationUk: "Три рівні опори дають V = (V1+V2)/3. Третій опір на нуль не дозволяє усереднити лише два джерела.",
    explanationEn: "Three equal resistances give V = (V1+V2)/3. The third resistor to zero stops a plain average of the two sources.",
  });
}

/**
 * The lesson's constant diode drop is an ideal source, not a SPICE diode curve.
 * Current is (Vin − Vdrop) / R.
 */
export function constantDropLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vin: number,
  vdrop: number,
  resistance: number,
): Exercise {
  const current = (vin - vdrop) / resistance;
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        part("V1", "dc_voltage", String(vin), 40, 40, ["in", "0"]),
        part("R1", "resistor", String(resistance), 180, 40, ["in", "mid"]),
        part("VD", "dc_voltage", String(vdrop), 320, 40, ["mid", "0"]),
        part("GND", "ground", "", 40, 180, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "VD", "1", "mid"),
        wire("w3", "VD", "2", "V1", "2", "0"),
        wire("w4", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: { type: "op" },
    criteria: [currentCriterion(current, "Струм при сталому спаді", "Current at the constant drop")],
    explanationUk: "На резисторі лишається Vin−Vdrop. Струм є цією різницею, поділеною на R. Спад заданий джерелом, не кривою діода.",
    explanationEn: "The resistor keeps Vin−Vdrop. The current is that difference divided by R. The drop is a source, not a diode curve.",
  });
}

function acSource(id: string, vpeak: number, nodes: string[]) {
  const amp = String(vpeak);
  return part(id, "ac_voltage", amp, 40, 40, nodes, { acAmplitude: amp, acPhase: "0" });
}

function acAnalysis(freq: number) {
  return { type: "ac" as const, ac: { variation: "lin" as const, points: 1, fStart: freq, fStop: freq } };
}

/** One sine source and one resistor. The current magnitude uses the same scale as the source amplitude. */
export function acResistiveLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vpeak: number,
  resistance: number,
  freq = 50,
): Exercise {
  const current = vpeak / resistance;
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        acSource("V1", vpeak, ["in", "0"]),
        part("R1", "resistor", String(resistance), 200, 40, ["in", "0"]),
        part("GND", "ground", "", 40, 160, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "V1", "2", "0"),
        wire("w3", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: acAnalysis(freq),
    criteria: [currentCriterion(current, "Модуль струму джерела", "Source current magnitude")],
    explanationUk: "На одному омічному резисторі модуль струму дорівнює модулю напруги, поділеному на R. Реактивного елемента немає.",
    explanationEn: "On one ohmic resistor the current magnitude is the voltage magnitude divided by R. There is no reactance.",
  });
}

/** Series resistor and inductor. Reactance is ωL at the stated frequency. */
export function acSeriesRlLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vpeak: number,
  resistance: number,
  reactance: number,
  freq = 50,
): Exercise {
  const inductance = reactance / (2 * Math.PI * freq);
  const current = vpeak / Math.hypot(resistance, reactance);
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        acSource("V1", vpeak, ["in", "0"]),
        part("R1", "resistor", String(resistance), 180, 40, ["in", "mid"]),
        part("L1", "inductor", String(inductance), 320, 40, ["mid", "0"]),
        part("GND", "ground", "", 40, 180, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "L1", "1", "mid"),
        wire("w3", "L1", "2", "V1", "2", "0"),
        wire("w4", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: acAnalysis(freq),
    criteria: [currentCriterion(current, "Модуль струму RL", "RL current magnitude")],
    explanationUk: "Модуль струму є |V| / sqrt(R²+X²). X заданий для цієї частоти, тож індуктивність дорівнює X/ω.",
    explanationEn: "The current magnitude is |V| / sqrt(R²+X²). X is stated at this frequency, so the inductance is X/ω.",
  });
}

/** Series inductor on top and a resistor to ground. |Vout| = |V|·R / sqrt(R²+X²). */
export function acReactanceDividerLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vpeak: number,
  resistance: number,
  reactance: number,
  freq = 50,
): Exercise {
  const inductance = reactance / (2 * Math.PI * freq);
  const vout = (vpeak * resistance) / Math.hypot(resistance, reactance);
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        acSource("V1", vpeak, ["in", "0"]),
        part("L1", "inductor", String(inductance), 180, 40, ["in", "out"]),
        part("R1", "resistor", String(resistance), 320, 80, ["out", "0"]),
        part("GND", "ground", "", 40, 180, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "L1", "1", "in"),
        wire("w2", "L1", "2", "R1", "1", "out"),
        wire("w3", "R1", "2", "V1", "2", "0"),
        wire("w4", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: acAnalysis(freq),
    criteria: [nodeCriterion("out", vout, "Модуль напруги дільника", "Divider voltage magnitude", "magnitude")],
    explanationUk: "Верхнє плече є +jX, нижнє є R. Модуль виходу |V|·R/sqrt(R²+X²). На іншій частоті X уже інший.",
    explanationEn: "The upper arm is +jX and the lower arm is R. The output magnitude is |V|·R/sqrt(R²+X²). At another frequency X is a different number.",
  });
}

/**
 * Series R, L, and C at the frequency where ω²·L·C = 1.
 * The capacitor-node magnitude equals the coil voltage I·X.
 */
export function seriesResonanceLab(
  id: string,
  promptUk: string,
  promptEn: string,
  vpeak: number,
  resistance: number,
  capacitance: number,
  freq: number,
): Exercise {
  const omega = 2 * Math.PI * freq;
  const inductance = 1 / (omega * omega * capacitance);
  const coilVolts = (vpeak / resistance) / (omega * capacitance);
  return createCircuitLab({
    id,
    promptUk,
    promptEn,
    circuitDocument: schematic(
      [
        acSource("V1", vpeak, ["in", "0"]),
        part("R1", "resistor", String(resistance), 160, 40, ["in", "mid"]),
        part("L1", "inductor", String(inductance), 280, 40, ["mid", "coil"]),
        part("C1", "capacitor", String(capacitance), 400, 80, ["coil", "0"]),
        part("GND", "ground", "", 40, 180, ["0"]),
      ],
      [
        wire("w1", "V1", "1", "R1", "1", "in"),
        wire("w2", "R1", "2", "L1", "1", "mid"),
        wire("w3", "L1", "2", "C1", "1", "coil"),
        wire("w4", "C1", "2", "V1", "2", "0"),
        wire("w5", "V1", "2", "GND", "1", "0"),
      ],
    ),
    analysis: acAnalysis(freq),
    criteria: [nodeCriterion("coil", coilVolts, "Модуль напруги на конденсаторі", "Capacitor-node magnitude", "magnitude")],
    explanationUk: "На резонансі струм задає лише R: I = V/R. Напруга на конденсаторі щодо землі має модуль I·X і збігається з напругою на котушці.",
    explanationEn: "At resonance only R sets the current: I = V/R. The capacitor voltage to ground has magnitude I·X, the same as the coil voltage.",
  });
}
