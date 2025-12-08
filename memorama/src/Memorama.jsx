import { useState, useEffect } from 'react';
import './Memorama.css'; // Asegúrate de importar el CSS correcto

const cardImages = [
  { "src": "🦁", matched: false },
  { "src": "🦊", matched: false },
  { "src": "🐸", matched: false },
  { "src": "🐙", matched: false },
  { "src": "🦄", matched: false },
  { "src": "🐲", matched: false }
];

export default function Memorama() {
  const [cards, setCards] = useState([]);
  const [turns, setTurns] = useState(0);
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [disabled, setDisabled] = useState(false);

  // Mezclar cartas
  const shuffleCards = () => {
    const shuffledCards = [...cardImages, ...cardImages]
      .sort(() => Math.random() - 0.5)
      .map((card) => ({ ...card, id: Math.random() }));
    
    setChoiceOne(null);
    setChoiceTwo(null);
    setCards(shuffledCards);
    setTurns(0);
  };

  // Manejar elección
  const handleChoice = (card) => {
    if (!disabled) {
      choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
    }
  };

  // Comparar elecciones
  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true); // Bloquear clics mientras se compara
      if (choiceOne.src === choiceTwo.src) {
        setCards(prevCards => {
          return prevCards.map(card => {
            if (card.src === choiceOne.src) {
              return { ...card, matched: true };
            }
            return card;
          });
        });
        resetTurn();
      } else {
        setTimeout(() => resetTurn(), 1000);
      }
    }
  }, [choiceOne, choiceTwo]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prevTurns => prevTurns + 1);
    setDisabled(false);
  };

  useEffect(() => {
    shuffleCards();
  }, []);

  return (
    <div className="memorama-container">
      <h1>Memorama Emoji 🧩</h1>
      <button onClick={shuffleCards}>Nuevo Juego</button>
      
      <div className="card-grid">
        {cards.map(card => (
          <div className="card" key={card.id}>
            <div 
              className={card === choiceOne || card === choiceTwo || card.matched ? "flipped" : ""}
              onClick={() => handleChoice(card)}
            >
              {/* Cara Frontal (La interrogación) */}
              <div className="front">❓</div>
              {/* Cara Trasera (El Emoji) */}
              <div className="back">{card.src}</div>
            </div>
          </div>
        ))}
      </div>
      <p>Turnos: {turns}</p>
    </div>
  );
}