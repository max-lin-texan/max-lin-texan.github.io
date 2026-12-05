const colors = ["#22d3ee", "#818cf8", "#34d399", "#f4b76a", "#f472b6"];
const NS = "http://www.w3.org/2000/svg";

const modules = {
  cluster: {
    eyebrow: "MODULE 01 / UNSUPERVISED LEARNING",
    title: "A little structure emerges.",
    caption: "K-means assigns generated points to the nearest centroid. The data are generated independently each time.",
    legend: ["Predicted groups", "Centroids"],
    controls: `
      <p class="eyebrow">01 / SET THE SCENE</p>
      <h3>Cluster playground</h3>
      <p class="control-intro">Create independent point clouds, then compare how K-means groups them.</p>
      <label class="control-label" for="cluster-count">Number of clusters <output id="cluster-count-output">3</output></label>
      <input id="cluster-count" type="range" min="2" max="5" value="3">
      <label class="control-label" for="point-count">Generated points <output id="point-count-output">150</output></label>
      <input id="point-count" type="range" min="60" max="240" step="10" value="150">
      <label class="control-label" for="cluster-separation">Cluster separation <output id="cluster-separation-output">2.0</output></label>
      <input id="cluster-separation" type="range" min="1" max="3.5" step=".1" value="2">
      <label class="control-label" for="cluster-spread">Point dispersion <output id="cluster-spread-output">0.65</output></label>
      <input id="cluster-spread" type="range" min=".25" max="1.5" step=".05" value=".65">
      <label class="check-control"><input id="show-centroids" type="checkbox" checked> Show predicted centroids</label>
      <button class="button button-primary control-action" id="regenerate-clusters" type="button">Regenerate points <span aria-hidden="true">↻</span></button>
      <div class="control-result"><span>WITHIN-CLUSTER SUM OF SQUARES</span><b id="cluster-wcss">—</b></div>
      <p class="control-footnote">Color shows predicted assignment, not the generated source group. K-means is initialized randomly.</p>`,
  },
  probability: {
    eyebrow: "MODULE 02 / PROBABILITY",
    title: "A curve with a meaning.",
    caption: "Probability density curves describe relative likelihood, not the probability of one exact continuous value.",
    legend: ["Probability density"],
    controls: `
      <p class="eyebrow">02 / SHAPE A DISTRIBUTION</p>
      <h3>Probability explorer</h3>
      <p class="control-intro">Choose a probability density and explore how its parameters shape the curve.</p>
      <label class="control-label" for="distribution-type">Distribution</label>
      <select class="control-select" id="distribution-type"><option value="normal">Normal</option><option value="uniform">Uniform</option><option value="exponential">Exponential</option></select>
      <div id="distribution-params"></div>
      <div class="formula-card"><span>PROBABILITY DENSITY</span><b id="distribution-formula">f(x) = …</b><p id="distribution-explanation"></p></div>
      <button class="button button-quiet control-action" id="reset-distribution" type="button">Reset parameters <span aria-hidden="true">↺</span></button>
      <p class="control-footnote">The vertical axis is density. The area under each complete curve equals 1.</p>`,
  },
  signal: {
    eyebrow: "MODULE 03 / SIGNAL EXPLORATION",
    title: "Signals, separated.",
    caption: "A mathematical signal with independently generated noise. Change its form and parameters to see the series respond.",
    legend: ["Signal", "Noisy observation"],
    controls: `
      <p class="eyebrow">03 / COMPOSE A SIGNAL</p>
      <h3>Time-series explorer</h3>
      <p class="control-intro">Adjust a mathematical signal. New random noise is generated on each reset.</p>
      <label class="control-label" for="signal-type">Signal form</label>
      <select class="control-select" id="signal-type"><option value="sine">Sine wave</option><option value="cosine">Cosine wave</option><option value="trend">Linear trend</option><option value="combined">Wave + trend</option></select>
      <label class="control-label" for="signal-amplitude">Amplitude <output id="signal-amplitude-output">1.0</output></label>
      <input id="signal-amplitude" type="range" min=".3" max="2.5" step=".1" value="1">
      <label class="control-label" for="signal-frequency">Frequency <output id="signal-frequency-output">1.5</output></label>
      <input id="signal-frequency" type="range" min=".5" max="4" step=".1" value="1.5">
      <label class="control-label" for="signal-noise">Noise level <output id="signal-noise-output">0.30</output></label>
      <input id="signal-noise" type="range" min="0" max=".8" step=".05" value=".3">
      <button class="button button-primary control-action" id="regenerate-signal" type="button">Regenerate noise <span aria-hidden="true">↻</span></button>
      <div class="control-result"><span>OBSERVATIONS</span><b>120 <small>synthetic points</small></b></div>
      <p class="control-footnote">Both series are mathematical examples—not measurements from any real-world subject.</p>`,
  },
  correlation: {
    eyebrow: "MODULE 04 / RELATIONSHIPS",
    title: "A relationship, not a cause.",
    caption: "Pearson's correlation coefficient summarizes linear association. Correlation alone does not establish causation.",
    legend: ["Pearson correlation · r"],
    controls: `
      <p class="eyebrow">04 / COMPARE VARIABLES</p>
      <h3>Correlation explorer</h3>
      <p class="control-intro">Generate independent mathematical variables with relationships controlled by one latent signal.</p>
      <label class="control-label" for="variable-count">Number of variables <output id="variable-count-output">4</output></label>
      <input id="variable-count" type="range" min="3" max="6" value="4">
      <label class="control-label" for="correlation-noise">Relationship noise <output id="correlation-noise-output">0.35</output></label>
      <input id="correlation-noise" type="range" min=".05" max="1" step=".05" value=".35">
      <label class="control-label" for="relationship-pattern">Pattern</label>
      <select class="control-select" id="relationship-pattern"><option value="shared">Shared signal</option><option value="alternating">Alternating direction</option><option value="independent">Independent variables</option></select>
      <button class="button button-primary control-action" id="regenerate-correlation" type="button">Regenerate variables <span aria-hidden="true">↻</span></button>
      <p class="control-footnote">Values use Pearson's r (−1 to +1). This synthetic example cannot indicate real-world causal relationships.</p>`,
  },
};

function randomNormal() {
  const u = Math.max(Number.EPSILON, Math.random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function renderFrame(svg, { x = 56, y = 28, width = 620, height = 292, xLabel = "", yLabel = "", xTicks = 5, yTicks = 4 } = {}) {
  svg.replaceChildren();
  const summary = svgElement("title", { id: "chart-summary" });
  svg.append(summary);
  for (let index = 0; index <= yTicks; index += 1) {
    const position = y + (height / yTicks) * index;
    svg.append(svgElement("line", { x1: x, y1: position, x2: x + width, y2: position, class: "svg-grid" }));
  }
  for (let index = 0; index <= xTicks; index += 1) {
    const position = x + (width / xTicks) * index;
    svg.append(svgElement("line", { x1: position, y1: y, x2: position, y2: y + height, class: "svg-grid svg-grid-vertical" }));
  }
  svg.append(svgElement("line", { x1: x, y1: y + height, x2: x + width, y2: y + height, class: "svg-axis" }));
  svg.append(svgElement("line", { x1: x, y1: y, x2: x, y2: y + height, class: "svg-axis" }));
  if (xLabel) {
    const text = svgElement("text", { x: x + width / 2, y: y + height + 40, class: "svg-label", "text-anchor": "middle" });
    text.textContent = xLabel;
    svg.append(text);
  }
  if (yLabel) {
    const text = svgElement("text", { x: 16, y: y + height / 2, class: "svg-label", "text-anchor": "middle", transform: `rotate(-90 16 ${y + height / 2})` });
    text.textContent = yLabel;
    svg.append(text);
  }
  return { x, y, width, height };
}

function setHeader(config) {
  document.querySelector("#chart-eyebrow").textContent = config.eyebrow;
  document.querySelector("#chart-title").textContent = config.title;
  document.querySelector("#chart-caption").textContent = config.caption;
  const legend = document.querySelector("#chart-legend");
  legend.replaceChildren();
  config.legend.forEach((text, index) => {
    const item = document.createElement("span");
    const swatch = document.createElement("i");
    swatch.style.setProperty("--legend-color", index === 1 && text === "Centroids" ? "#f1f5f9" : colors[index]);
    item.append(swatch, document.createTextNode(text));
    legend.append(item);
  });
}

function gaussianData(groups, count, separation, spread) {
  return Array.from({ length: count }, (_, index) => {
    const source = index % groups;
    const angle = (Math.PI * 2 * source) / groups - Math.PI / 2;
    const center = { x: Math.cos(angle) * separation, y: Math.sin(angle) * separation };
    return {
      x: center.x + randomNormal() * spread,
      y: center.y + randomNormal() * spread,
      source,
    };
  });
}

function kMeans(points, k) {
  const shuffled = [...points];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  let centroids = shuffled.slice(0, k).map(({ x, y }) => ({ x, y }));
  let assignments = new Array(points.length).fill(-1);
  for (let iteration = 0; iteration < 50; iteration += 1) {
    let changed = false;
    points.forEach((point, index) => {
      let closest = 0;
      let distance = Infinity;
      centroids.forEach((centroid, centroidIndex) => {
        const candidate = (point.x - centroid.x) ** 2 + (point.y - centroid.y) ** 2;
        if (candidate < distance) {
          distance = candidate;
          closest = centroidIndex;
        }
      });
      if (assignments[index] !== closest) changed = true;
      assignments[index] = closest;
    });
    const sums = centroids.map(() => ({ x: 0, y: 0, count: 0 }));
    points.forEach((point, index) => {
      const sum = sums[assignments[index]];
      sum.x += point.x;
      sum.y += point.y;
      sum.count += 1;
    });
    const reseeded = new Set();
    centroids = sums.map((sum) => {
      if (sum.count) return { x: sum.x / sum.count, y: sum.y / sum.count };
      changed = true;
      let farthest = 0;
      let distance = -1;
      points.forEach((point, index) => {
        if (reseeded.has(index)) return;
        const centroid = centroids[assignments[index]];
        const candidate = (point.x - centroid.x) ** 2 + (point.y - centroid.y) ** 2;
        if (candidate > distance) {
          farthest = index;
          distance = candidate;
        }
      });
      reseeded.add(farthest);
      return { x: points[farthest].x, y: points[farthest].y };
    });
    if (!changed) break;
  }
  const wcss = points.reduce((sum, point, index) => {
    const centroid = centroids[assignments[index]];
    return sum + (point.x - centroid.x) ** 2 + (point.y - centroid.y) ** 2;
  }, 0);
  return { assignments, centroids, wcss };
}

function drawClusters(state) {
  const svg = document.querySelector("#lab-chart");
  const frame = renderFrame(svg, { xLabel: "Feature dimension 1", yLabel: "Feature dimension 2" });
  const points = gaussianData(state.k, state.count, state.separation, state.spread);
  const model = kMeans(points, state.k);
  const extent = Math.max(4, state.separation + state.spread * 4);
  const mapX = (value) => frame.x + ((value + extent) / (extent * 2)) * frame.width;
  const mapY = (value) => frame.y + frame.height - ((value + extent) / (extent * 2)) * frame.height;
  points.forEach((point, index) => {
    svg.append(svgElement("circle", {
      cx: mapX(point.x), cy: mapY(point.y), r: 3.2,
      fill: colors[model.assignments[index] % colors.length],
      class: "cluster-point", opacity: ".82",
    }));
  });
  if (state.showCentroids) model.centroids.forEach((centroid, index) => {
    const group = svgElement("g", { class: "centroid" });
    group.append(
      svgElement("circle", { cx: mapX(centroid.x), cy: mapY(centroid.y), r: 9, fill: colors[index % colors.length] }),
      svgElement("path", { d: `M${mapX(centroid.x) - 5} ${mapY(centroid.y)}h10M${mapX(centroid.x)} ${mapY(centroid.y) - 5}v10`, class: "centroid-cross" }),
    );
    svg.append(group);
  });
  document.querySelector("#chart-summary").textContent = `K-means predicted ${state.k} groups among ${state.count} independently generated points. Within-cluster sum of squares is ${model.wcss.toFixed(2)}.`;
  document.querySelector("#cluster-wcss").textContent = model.wcss.toFixed(2);
}

function normalPdf(x, mean, standardDeviation) {
  return Math.exp(-0.5 * ((x - mean) / standardDeviation) ** 2) / (standardDeviation * Math.sqrt(2 * Math.PI));
}

function drawProbability(state) {
  const svg = document.querySelector("#lab-chart");
  let xMin, xMax, pdf, formula, explanation;
  if (state.type === "normal") {
    xMin = state.mean - state.sd * 4;
    xMax = state.mean + state.sd * 4;
    pdf = (x) => normalPdf(x, state.mean, state.sd);
    formula = "f(x) = exp(−(x − μ)² / 2σ²) / (σ√2π)";
    explanation = `A normal curve centered at μ = ${state.mean.toFixed(1)} with standard deviation σ = ${state.sd.toFixed(1)}.`;
  } else if (state.type === "uniform") {
    xMin = state.low - (state.high - state.low) * 0.15;
    xMax = state.high + (state.high - state.low) * 0.15;
    pdf = (x) => x >= state.low && x <= state.high ? 1 / (state.high - state.low) : 0;
    formula = "f(x) = 1 / (b − a),  a ≤ x ≤ b";
    explanation = `Equal density between a = ${state.low.toFixed(1)} and b = ${state.high.toFixed(1)}; zero outside that interval.`;
  } else {
    xMin = 0;
    xMax = 6 / state.rate;
    pdf = (x) => x >= 0 ? state.rate * Math.exp(-state.rate * x) : 0;
    formula = "f(x) = λe^(−λx),  x ≥ 0";
    explanation = `An exponential curve with rate λ = ${state.rate.toFixed(1)}. Its mean is 1/λ = ${(1 / state.rate).toFixed(2)}.`;
  }
  const samples = Array.from({ length: 181 }, (_, index) => {
    const x = xMin + ((xMax - xMin) * index) / 180;
    return { x, y: pdf(x) };
  });
  const yMax = Math.max(...samples.map((sample) => sample.y)) * 1.15;
  const frame = renderFrame(svg, { xLabel: "x", yLabel: "Density" });
  const mapX = (value) => frame.x + ((value - xMin) / (xMax - xMin)) * frame.width;
  const mapY = (value) => frame.y + frame.height - (value / yMax) * frame.height;
  const d = samples.map((sample, index) => `${index ? "L" : "M"}${mapX(sample.x).toFixed(2)} ${mapY(sample.y).toFixed(2)}`).join(" ");
  svg.append(svgElement("path", { d: `${d} L${mapX(xMax)} ${frame.y + frame.height} L${mapX(xMin)} ${frame.y + frame.height} Z`, class: "density-area" }));
  svg.append(svgElement("path", { d, class: "density-line" }));
  const title = svgElement("title");
  title.textContent = `${state.type} probability density function`;
  svg.prepend(title);
  document.querySelector("#distribution-formula").textContent = formula;
  document.querySelector("#distribution-explanation").textContent = explanation;
  document.querySelector("#chart-summary").textContent = `${state.type} probability density curve. ${explanation}`;
}

function drawSignal(state) {
  const svg = document.querySelector("#lab-chart");
  const frame = renderFrame(svg, { xLabel: "Time (arbitrary units)", yLabel: "Signal value" });
  const sampleCount = 120;
  const observations = Array.from({ length: sampleCount }, (_, index) => {
    const x = index / (sampleCount - 1);
    const phase = x * Math.PI * 2 * state.frequency;
    let signal = state.amplitude * Math.sin(phase);
    if (state.type === "cosine") signal = state.amplitude * Math.cos(phase);
    if (state.type === "trend") signal = state.amplitude * (2 * x - 1);
    if (state.type === "combined") signal = state.amplitude * Math.sin(phase) + (x - 0.5) * state.amplitude;
    return { x, signal, noisy: signal + randomNormal() * state.noise };
  });
  const range = state.amplitude * (state.type === "combined" ? 1.65 : 1.25) + state.noise * 3;
  const mapX = (value) => frame.x + value * frame.width;
  const mapY = (value) => frame.y + frame.height * (1 - (value + range) / (range * 2));
  const toPath = (key) => observations.map((point, index) => `${index ? "L" : "M"}${mapX(point.x).toFixed(2)} ${mapY(point[key]).toFixed(2)}`).join(" ");
  svg.append(svgElement("path", { d: toPath("noisy"), class: "signal-noise-line" }));
  svg.append(svgElement("path", { d: toPath("signal"), class: "signal-line" }));
  observations.forEach((point, index) => {
    const observation = svgElement("circle", {
      cx: mapX(point.x),
      cy: mapY(point.noisy),
      r: 2.2,
      class: "signal-point",
      tabindex: "0",
      "aria-label": `Observation ${index + 1}, time ${point.x.toFixed(2)}, value ${point.noisy.toFixed(2)}`,
    });
    const title = svgElement("title");
    title.textContent = `t = ${point.x.toFixed(2)}, value = ${point.noisy.toFixed(2)}`;
    observation.append(title);
    svg.append(observation);
  });
  document.querySelector("#chart-summary").textContent = `${state.type} signal with amplitude ${state.amplitude.toFixed(1)}, frequency ${state.frequency.toFixed(1)}, and synthetic noise level ${state.noise.toFixed(2)}. 120 points.`;
}

function drawCorrelation(state) {
  const svg = document.querySelector("#lab-chart");
  const count = state.variables;
  const sampleSize = 120;
  const latent = Array.from({ length: sampleSize }, () => randomNormal());
  const values = Array.from({ length: count }, (_, variableIndex) => Array.from({ length: sampleSize }, (_, row) => {
    const direction = state.pattern === "alternating" && variableIndex % 2 ? -1 : 1;
    const shared = state.pattern === "independent" ? 0 : latent[row] * direction;
    return shared + randomNormal() * state.noise;
  }));
  const matrix = values.map((left) => values.map((right) => {
    const meanLeft = left.reduce((sum, value) => sum + value, 0) / sampleSize;
    const meanRight = right.reduce((sum, value) => sum + value, 0) / sampleSize;
    const numerator = left.reduce((sum, value, index) => sum + (value - meanLeft) * (right[index] - meanRight), 0);
    const sumLeft = left.reduce((sum, value) => sum + (value - meanLeft) ** 2, 0);
    const sumRight = right.reduce((sum, value) => sum + (value - meanRight) ** 2, 0);
    return numerator / Math.sqrt(sumLeft * sumRight);
  }));
  svg.replaceChildren();
  const title = svgElement("title", { id: "chart-summary" });
  svg.append(title);
  const size = Math.min(300, 58 * count);
  const cell = size / count;
  const startX = (720 - size) / 2;
  const startY = 44;
  matrix.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
    const intensity = Math.abs(value);
    const fill = value >= 0 ? `rgba(34, 211, 238, ${0.1 + intensity * 0.72})` : `rgba(129, 140, 248, ${0.1 + intensity * 0.72})`;
    const rect = svgElement("rect", {
      x: startX + columnIndex * cell + 2,
      y: startY + rowIndex * cell + 2,
      width: cell - 4,
      height: cell - 4,
      rx: 8,
      fill,
      class: "heat-cell",
      tabindex: "0",
      role: "img",
      "aria-label": `Variable ${rowIndex + 1} and variable ${columnIndex + 1}: correlation ${value.toFixed(2)}`,
    });
    rect.append(svgElement("title"));
    rect.querySelector("title").textContent = `Variable ${rowIndex + 1} × variable ${columnIndex + 1}: r = ${value.toFixed(2)}`;
    svg.append(rect);
    const label = svgElement("text", {
      x: startX + columnIndex * cell + cell / 2,
      y: startY + rowIndex * cell + cell / 2 + 5,
      class: "heat-value",
      "text-anchor": "middle",
    });
    label.textContent = value.toFixed(2);
    svg.append(label);
  }));
  for (let index = 0; index < count; index += 1) {
    const top = svgElement("text", { x: startX + index * cell + cell / 2, y: 30, class: "svg-label", "text-anchor": "middle" });
    top.textContent = `V${index + 1}`;
    const left = svgElement("text", { x: startX - 18, y: startY + index * cell + cell / 2 + 4, class: "svg-label", "text-anchor": "end" });
    left.textContent = `V${index + 1}`;
    svg.append(top, left);
  }
  const summary = matrix.map((row, index) => `Variable ${index + 1}: ${row.map((value) => value.toFixed(2)).join(", ")}`).join(". ");
  document.querySelector("#chart-summary").textContent = `Synthetic Pearson correlation matrix with ${count} variables and ${sampleSize} generated observations per variable. ${summary}`;
}

function setOutput(inputId, outputId, digits = 1) {
  const input = document.querySelector(`#${inputId}`);
  const output = document.querySelector(`#${outputId}`);
  if (input && output) output.value = Number(input.value).toFixed(digits);
}

function initializeClusterControls(render) {
  const state = { k: 3, count: 150, separation: 2, spread: 0.65, showCentroids: true };
  const update = () => {
    state.k = Number(document.querySelector("#cluster-count").value);
    state.count = Number(document.querySelector("#point-count").value);
    state.separation = Number(document.querySelector("#cluster-separation").value);
    state.spread = Number(document.querySelector("#cluster-spread").value);
    state.showCentroids = document.querySelector("#show-centroids").checked;
    setOutput("cluster-count", "cluster-count-output", 0);
    setOutput("point-count", "point-count-output", 0);
    setOutput("cluster-separation", "cluster-separation-output", 1);
    setOutput("cluster-spread", "cluster-spread-output", 2);
    render(state);
  };
  ["cluster-count", "point-count", "cluster-separation", "cluster-spread", "show-centroids"].forEach((id) => {
    document.querySelector(`#${id}`).addEventListener("input", update);
  });
  document.querySelector("#regenerate-clusters").addEventListener("click", update);
  update();
}

function initializeProbabilityControls(render) {
  const state = { type: "normal", mean: 0, sd: 1, low: -2, high: 2, rate: 1 };
  const params = document.querySelector("#distribution-params");
  const updateParams = () => {
    state.type = document.querySelector("#distribution-type").value;
    if (state.type === "normal") {
      params.innerHTML = `
        <label class="control-label" for="normal-mean">Mean (μ) <output id="normal-mean-output">${state.mean.toFixed(1)}</output></label>
        <input id="normal-mean" type="range" min="-3" max="3" step=".1" value="${state.mean}">
        <label class="control-label" for="normal-sd">Standard deviation (σ) <output id="normal-sd-output">${state.sd.toFixed(1)}</output></label>
        <input id="normal-sd" type="range" min=".3" max="2.5" step=".1" value="${state.sd}">`;
      document.querySelector("#normal-mean").addEventListener("input", () => { state.mean = Number(document.querySelector("#normal-mean").value); setOutput("normal-mean", "normal-mean-output"); render(state); });
      document.querySelector("#normal-sd").addEventListener("input", () => { state.sd = Number(document.querySelector("#normal-sd").value); setOutput("normal-sd", "normal-sd-output"); render(state); });
    } else if (state.type === "uniform") {
      params.innerHTML = `
        <label class="control-label" for="uniform-width">Interval half-width <output id="uniform-width-output">${((state.high - state.low) / 2).toFixed(1)}</output></label>
        <input id="uniform-width" type="range" min=".5" max="4" step=".1" value="${(state.high - state.low) / 2}">`;
      document.querySelector("#uniform-width").addEventListener("input", () => {
        const halfWidth = Number(document.querySelector("#uniform-width").value);
        state.low = -halfWidth;
        state.high = halfWidth;
        setOutput("uniform-width", "uniform-width-output");
        render(state);
      });
    } else {
      params.innerHTML = `
        <label class="control-label" for="exponential-rate">Rate (λ) <output id="exponential-rate-output">${state.rate.toFixed(1)}</output></label>
        <input id="exponential-rate" type="range" min=".3" max="2.5" step=".1" value="${state.rate}">`;
      document.querySelector("#exponential-rate").addEventListener("input", () => {
        state.rate = Number(document.querySelector("#exponential-rate").value);
        setOutput("exponential-rate", "exponential-rate-output");
        render(state);
      });
    }
    render(state);
  };
  document.querySelector("#distribution-type").addEventListener("change", updateParams);
  document.querySelector("#reset-distribution").addEventListener("click", () => {
    document.querySelector("#distribution-type").value = "normal";
    state.mean = 0;
    state.sd = 1;
    state.low = -2;
    state.high = 2;
    state.rate = 1;
    updateParams();
  });
  updateParams();
}

function initializeSignalControls(render) {
  const state = { type: "sine", amplitude: 1, frequency: 1.5, noise: 0.3 };
  const update = () => {
    state.type = document.querySelector("#signal-type").value;
    state.amplitude = Number(document.querySelector("#signal-amplitude").value);
    state.frequency = Number(document.querySelector("#signal-frequency").value);
    state.noise = Number(document.querySelector("#signal-noise").value);
    setOutput("signal-amplitude", "signal-amplitude-output", 1);
    setOutput("signal-frequency", "signal-frequency-output", 1);
    setOutput("signal-noise", "signal-noise-output", 2);
    render(state);
  };
  ["signal-type", "signal-amplitude", "signal-frequency", "signal-noise"].forEach((id) => {
    document.querySelector(`#${id}`).addEventListener("input", update);
    document.querySelector(`#${id}`).addEventListener("change", update);
  });
  document.querySelector("#regenerate-signal").addEventListener("click", update);
  update();
}

function initializeCorrelationControls(render) {
  const state = { variables: 4, noise: 0.35, pattern: "shared" };
  const update = () => {
    state.variables = Number(document.querySelector("#variable-count").value);
    state.noise = Number(document.querySelector("#correlation-noise").value);
    state.pattern = document.querySelector("#relationship-pattern").value;
    setOutput("variable-count", "variable-count-output", 0);
    setOutput("correlation-noise", "correlation-noise-output", 2);
    render(state);
  };
  ["variable-count", "correlation-noise", "relationship-pattern"].forEach((id) => {
    document.querySelector(`#${id}`).addEventListener("input", update);
    document.querySelector(`#${id}`).addEventListener("change", update);
  });
  document.querySelector("#regenerate-correlation").addEventListener("click", update);
  update();
}

export function initializeLab({ reduceMotion }) {
  const tabs = [...document.querySelectorAll(".lab-tab")];
  const controls = document.querySelector("#lab-controls");
  let activeModule = "cluster";
  const initializeModule = (moduleId) => {
    activeModule = moduleId;
    document.querySelector("#panel-lab").setAttribute("aria-labelledby", `tab-${moduleId}`);
    const config = modules[moduleId];
    setHeader(config);
    controls.innerHTML = config.controls;
    if (moduleId === "cluster") initializeClusterControls(drawClusters);
    if (moduleId === "probability") initializeProbabilityControls(drawProbability);
    if (moduleId === "signal") initializeSignalControls(drawSignal);
    if (moduleId === "correlation") initializeCorrelationControls(drawCorrelation);
  };
  const selectTab = (tab) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    initializeModule(tab.dataset.module);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      tabs[nextIndex].focus();
      selectTab(tabs[nextIndex]);
    });
  });
  document.querySelectorAll(".jump-to-lab").forEach((button) => {
    button.addEventListener("click", () => {
      const tab = tabs.find((candidate) => candidate.dataset.module === button.dataset.module);
      if (tab) {
        selectTab(tab);
        document.querySelector("#lab").scrollIntoView({ behavior: reduceMotion.matches ? "instant" : "smooth" });
        tab.focus({ preventScroll: true });
      }
    });
  });
  initializeModule(activeModule);
}
