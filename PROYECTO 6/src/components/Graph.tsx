import React, { useRef, useEffect } from "react";

// Actualizamos la interfaz de las Props para recibir el rango y el manejador de errores
interface GraphProps {
  functionString: string;
  xMin: number;
  xMax: number;
  onError: (message: string | null) => void; // Función para comunicar errores al padre
}

const Graph: React.FC<GraphProps> = ({
  functionString,
  xMin,
  xMax,
  onError,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Validación de entradas
    if (xMin >= xMax) {
      onError("El valor mínimo de X no puede ser mayor o igual al máximo.");
      return; // Detenemos la ejecución si el rango es inválido
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Limpiamos errores previos al intentar dibujar
    onError(null);

    const width = canvas.width;
    const height = canvas.height;

    // --- Lógica de Graficación Dinámica ---
    const evaluateFunction = (funcStr: string, x: number): number => {
      try {
        // Reemplazamos para permitir sintaxis más simples como x^2
        const sanitizedFunc = funcStr.replace(/\^/g, "**");
        const func = new Function(
          "x",
          `const {sin, cos, tan, exp, sqrt, pow, PI} = Math; return ${sanitizedFunc}`
        );
        const result = func(x);
        // Verificamos si el resultado no es un número (ej. división por cero)
        if (typeof result !== "number" || !isFinite(result)) {
          return NaN;
        }
        return result;
      } catch (e) {
        onError("La sintaxis de la función es inválida.");
        return NaN;
      }
    };

    // Primero, calculamos todos los puntos para determinar el rango de Y
    let yMin = Infinity,
      yMax = -Infinity;
    const points = [];
    for (let i = 0; i <= width; i++) {
      const xReal = xMin + (i / width) * (xMax - xMin);
      const yReal = evaluateFunction(functionString, xReal);
      points.push({ x: xReal, y: yReal });
      if (!isNaN(yReal)) {
        if (yReal < yMin) yMin = yReal;
        if (yReal > yMax) yMax = yReal;
      }
    }

    // Si no se pudo graficar ningún punto, no hacemos nada más
    if (yMin === Infinity) {
      ctx.clearRect(0, 0, width, height); // Limpiamos el canvas
      return;
    }

    // Añadimos un pequeño margen al rango de Y para que la gráfica no toque los bordes
    const yRange = yMax - yMin;
    yMin -= yRange * 0.1;
    yMax += yRange * 0.1;
    if (yMin === yMax) {
      // Evita división por cero si la función es constante
      yMin -= 1;
      yMax += 1;
    }

    // Limpiamos el canvas y dibujamos
    ctx.clearRect(0, 0, width, height);

    // Dibujamos la gráfica principal
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (const point of points) {
      if (isNaN(point.y)) {
        ctx.moveTo(point.x, point.y); // Levantamos el "lápiz" en discontinuidades
      } else {
        const xCanvas = ((point.x - xMin) / (xMax - xMin)) * width;
        const yCanvas = height - ((point.y - yMin) / (yMax - yMin)) * height;
        ctx.lineTo(xCanvas, yCanvas);
      }
    }
    ctx.stroke();
  }, [functionString, xMin, xMax, onError]); // El efecto se re-ejecuta si alguna de estas props cambia

  return <canvas ref={canvasRef} width="600" height="600" />;
};

export default Graph;
