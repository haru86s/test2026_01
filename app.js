const promptInput = document.getElementById("prompt");
const sendButton = document.getElementById("send");
const evaluateButton = document.getElementById("evaluate");
const resetButton = document.getElementById("reset");
const output = document.getElementById("llm-output");
const canvas = document.getElementById("canvas");
const scoreLabel = document.getElementById("score");
const imageScoreLabel = document.getElementById("image-score");
const ctx = canvas.getContext("2d");
const referenceCanvas = document.createElement("canvas");
referenceCanvas.width = canvas.width;
referenceCanvas.height = canvas.height;
const referenceCtx = referenceCanvas.getContext("2d");

const baseInstruction = {
  scene: "indoor-soft-light",
  subject: "cat",
  palette: {
    fur: "#e9a256",
    stripes: "#d18a42",
    paw: "#f5d7c4",
    background: "#fff7ec",
  },
  pose: {
    bodyAngle: -12,
    pawRaised: true,
    tongueOut: true,
    eyesClosed: true,
  },
  composition: {
    centerX: 280,
    centerY: 310,
    scale: 1,
  },
  details: {
    cheekFluff: true,
    softShadow: true,
    whiskers: 6,
  },
};

function simulateLLM(userPrompt) {
  const instruction = structuredClone(baseInstruction);
  const lower = userPrompt.toLowerCase();

  if (lower.includes("窓") || lower.includes("window")) {
    instruction.scene = "window-light";
  }
  if (lower.includes("子猫") || lower.includes("kitten")) {
    instruction.composition.scale = 0.85;
  }
  if (lower.includes("舌") || lower.includes("tongue")) {
    instruction.pose.tongueOut = true;
  }
  if (lower.includes("眠") || lower.includes("sleep")) {
    instruction.pose.eyesClosed = true;
  }

  instruction.prompt = userPrompt;
  instruction.version = "1.0";
  instruction.createdAt = new Date().toISOString();
  return instruction;
}

function scoreInstruction(instruction) {
  const checkpoints = [
    instruction.subject === "cat",
    instruction.pose.pawRaised,
    instruction.pose.tongueOut,
    instruction.pose.eyesClosed,
    instruction.details.cheekFluff,
    instruction.details.softShadow,
  ];
  const score = Math.round((checkpoints.filter(Boolean).length / checkpoints.length) * 100);
  return score;
}

function drawScene(instruction) {
  drawSceneOnContext(ctx, instruction);
}

function drawSceneOnContext(targetCtx, instruction) {
  targetCtx.clearRect(0, 0, canvas.width, canvas.height);

  targetCtx.fillStyle = instruction.palette.background;
  targetCtx.fillRect(0, 0, canvas.width, canvas.height);

  if (instruction.scene === "window-light") {
    targetCtx.fillStyle = "rgba(255, 255, 255, 0.6)";
    targetCtx.fillRect(20, 20, 180, 280);
  }

  const { centerX, centerY, scale } = instruction.composition;
  targetCtx.save();
  targetCtx.translate(centerX, centerY);
  targetCtx.scale(scale, scale);
  targetCtx.rotate((instruction.pose.bodyAngle * Math.PI) / 180);

  // Body
  targetCtx.fillStyle = instruction.palette.fur;
  targetCtx.beginPath();
  targetCtx.ellipse(0, 60, 120, 150, 0, 0, Math.PI * 2);
  targetCtx.fill();

  // Head
  targetCtx.beginPath();
  targetCtx.ellipse(-10, -70, 90, 80, 0, 0, Math.PI * 2);
  targetCtx.fill();

  // Ears
  targetCtx.fillStyle = "#f6bf8e";
  targetCtx.beginPath();
  targetCtx.moveTo(-80, -120);
  targetCtx.lineTo(-30, -160);
  targetCtx.lineTo(-20, -90);
  targetCtx.closePath();
  targetCtx.fill();

  targetCtx.beginPath();
  targetCtx.moveTo(20, -100);
  targetCtx.lineTo(70, -150);
  targetCtx.lineTo(80, -80);
  targetCtx.closePath();
  targetCtx.fill();

  // Stripes
  targetCtx.strokeStyle = instruction.palette.stripes;
  targetCtx.lineWidth = 6;
  for (let i = -60; i <= 60; i += 30) {
    targetCtx.beginPath();
    targetCtx.moveTo(i - 20, -10);
    targetCtx.lineTo(i + 10, 30);
    targetCtx.stroke();
  }

  // Face details
  targetCtx.fillStyle = "#2a1f16";
  if (instruction.pose.eyesClosed) {
    targetCtx.lineWidth = 4;
    targetCtx.beginPath();
    targetCtx.moveTo(-40, -70);
    targetCtx.lineTo(-10, -70);
    targetCtx.stroke();
    targetCtx.beginPath();
    targetCtx.moveTo(10, -70);
    targetCtx.lineTo(40, -70);
    targetCtx.stroke();
  }

  // Nose
  targetCtx.fillStyle = "#ef8a7a";
  targetCtx.beginPath();
  targetCtx.moveTo(-8, -45);
  targetCtx.lineTo(8, -45);
  targetCtx.lineTo(0, -35);
  targetCtx.closePath();
  targetCtx.fill();

  // Tongue
  if (instruction.pose.tongueOut) {
    targetCtx.fillStyle = "#ff8fb0";
    targetCtx.beginPath();
    targetCtx.ellipse(0, -18, 10, 18, 0, 0, Math.PI * 2);
    targetCtx.fill();
  }

  // Raised paw
  if (instruction.pose.pawRaised) {
    targetCtx.fillStyle = instruction.palette.fur;
    targetCtx.beginPath();
    targetCtx.ellipse(-100, -10, 40, 60, 0.5, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.fillStyle = instruction.palette.paw;
    targetCtx.beginPath();
    targetCtx.ellipse(-110, -20, 25, 30, 0.5, 0, Math.PI * 2);
    targetCtx.fill();
  }

  // Whiskers
  targetCtx.strokeStyle = "#caa180";
  targetCtx.lineWidth = 2;
  const whiskerOffsets = [-20, -5, 10];
  whiskerOffsets.forEach((offset) => {
    targetCtx.beginPath();
    targetCtx.moveTo(-20, -40 + offset);
    targetCtx.lineTo(-90, -50 + offset);
    targetCtx.stroke();
    targetCtx.beginPath();
    targetCtx.moveTo(20, -40 + offset);
    targetCtx.lineTo(90, -50 + offset);
    targetCtx.stroke();
  });

  targetCtx.restore();

  if (instruction.details.softShadow) {
    targetCtx.fillStyle = "rgba(0, 0, 0, 0.08)";
    targetCtx.beginPath();
    targetCtx.ellipse(centerX + 20, centerY + 180, 140, 30, 0, 0, Math.PI * 2);
    targetCtx.fill();
  }
}

function evaluateImage() {
  drawSceneOnContext(referenceCtx, baseInstruction);
  const rendered = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const reference = referenceCtx.getImageData(0, 0, canvas.width, canvas.height);
  let diffSum = 0;
  for (let i = 0; i < rendered.data.length; i += 4) {
    const dr = rendered.data[i] - reference.data[i];
    const dg = rendered.data[i + 1] - reference.data[i + 1];
    const db = rendered.data[i + 2] - reference.data[i + 2];
    diffSum += Math.abs(dr) + Math.abs(dg) + Math.abs(db);
  }
  const maxDiff = rendered.data.length * 255;
  const similarity = Math.max(0, 1 - diffSum / maxDiff);
  const score = Math.round(similarity * 100);
  imageScoreLabel.textContent = `差分スコア: ${score}`;
  return score;
}

function renderInstruction(instruction) {
  output.textContent = JSON.stringify(instruction, null, 2);
  scoreLabel.textContent = `現在の推定: ${scoreInstruction(instruction)}`;
  drawScene(instruction);
}

sendButton.addEventListener("click", () => {
  const instruction = simulateLLM(promptInput.value.trim());
  renderInstruction(instruction);
});

resetButton.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  output.textContent = "";
  scoreLabel.textContent = "現在の推定: --";
  imageScoreLabel.textContent = "未評価";
});

evaluateButton.addEventListener("click", () => {
  const instruction = simulateLLM(promptInput.value.trim());
  renderInstruction(instruction);
  evaluateImage();
});

renderInstruction(simulateLLM(promptInput.value));
