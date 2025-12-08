import { useState } from 'react'
// 1. IMPORTAMOS TU COMPONENTE
import Memorama from './Memorama' 
import './App.css'

function App() {
  return (
    <div className="App">
      {/* 2. RENDERIZAMOS EL COMPONENTE AQUI */}
      <Memorama />
    </div>
  )
}

export default App