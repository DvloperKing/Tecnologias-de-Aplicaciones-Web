import { useState } from "react";
import Graph from "./components/Graph";
import "../src/assets/style/style.css";

function App() {
  // Estado para la expresión de la función
  const [functionString, setFunctionString] = useState("Math.sin(x)");

  // Estado para el rango del eje X con valores iniciales
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);

  // Estado para manejar los mensajes de error
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="bg-dark min-vh-100 py-4">
      <div className="container text-white">
        <div className="row justify-content-center text-center mb-4">
          <div className="col-12">
            <h1 className="display-3 fw-bold">
              Graficador de Funciones Interactivo
            </h1>
            <p className="lead fw-semibold">Prototipo de GeoGebra mejorado</p>
          </div>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Sección de Entradas del Usuario */}
            <div className="bg-dark p-4 rounded border border-secondary">
              {/* Entrada para la Función */}
              <div className="input-group mb-3">
                <span className="input-group-text fw-bold">y =</span>
                <input
                  type="text"
                  className="form-control bg-secondary text-white border-secondary"
                  placeholder="Ej: Math.cos(x) * x"
                  value={functionString}
                  onChange={(e) => setFunctionString(e.target.value)}
                />
              </div>

              {/* Entradas para el Rango de X */}
              <div className="row g-3 align-items-center">
                <div className="col">
                  <div className="input-group">
                    <span className="input-group-text">X Mínimo</span>
                    <input
                      type="number"
                      className="form-control bg-secondary text-white border-secondary"
                      value={xMin}
                      onChange={(e) => setXMin(Number(e.target.value))}
                    />
                  </div>
                </div>
                <div className="col">
                  <div className="input-group">
                    <span className="input-group-text">X Máximo</span>
                    <input
                      type="number"
                      className="form-control bg-secondary text-white border-secondary"
                      value={xMax}
                      onChange={(e) => setXMax(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Muestra de Errores */}
            {error && (
              <div className="alert alert-danger mt-3" role="alert">
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>
        </div>

        {/* Componente del Gráfico */}
        <div className="row justify-content-center mt-4 mb-3">
          <div className="col-lg-8 bg-light p-3 rounded shadow-lg">
            <Graph
              functionString={functionString}
              xMin={xMin}
              xMax={xMax}
              onError={setError} // Pasamos la función para actualizar errores
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
