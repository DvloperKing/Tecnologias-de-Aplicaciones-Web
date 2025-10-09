const canvas = document.getElementById("graph");
const ctx = canvas.getContext("2d");

const width = canvas.width;
const height = canvas.height;
const originX = width / 2;
const originY = height / 2;

const scale = 20; // Aumenté un poco la escala para una mejor visualización

function drawAxes() {
  ctx.strokeStyle = "#0400ffff";
  ctx.lineWidth = 1;

  // Eje X
  ctx.beginPath();
  ctx.moveTo(0, originY);
  ctx.lineTo(width, originY);
  ctx.stroke();

  // Eje Y
  ctx.beginPath();
  ctx.moveTo(originX, 0);
  ctx.lineTo(originX, height);
  ctx.stroke();

  // Marcas de cuadrícula
  ctx.strokeStyle = "#8a8989ff";
  for (let x = -originX; x <= originX; x += scale) {
    ctx.beginPath();
    ctx.moveTo(originX + x, 0);
    ctx.lineTo(originX + x, height);
    ctx.stroke();
  }
  for (let y = -originY; y <= originY; y += scale) {
    ctx.beginPath();
    ctx.moveTo(0, originY + y);
    ctx.lineTo(width, originY + y);
    ctx.stroke();
  }
}

function evaluateFunction(funcString, x) {
  try {
    return eval(funcString);
  } catch (e) {
    console.error("Error al evaluar la función:", e);
    return NaN;
  }
}

function graph() {
  ctx.clearRect(0, 0, width, height);
  drawAxes();

  const functionInput = document.getElementById("functionInput");
  const funcString = functionInput.value;
  if (!funcString) {
    return;
  }

  ctx.strokeStyle = "#ffd700";
  ctx.lineWidth = 2;
  ctx.beginPath();

  for (let i = 0; i <= width; i++) {
    const xReal = (i - originX) / scale;
    const yReal = evaluateFunction(funcString, xReal);
    const yCanvas = originY - yReal * scale;

    if (i === 0) {
      ctx.moveTo(i, yCanvas);
    } else {
      ctx.lineTo(i, yCanvas);
    }
  }
  ctx.stroke();
}

window.onload = drawGraph;
