import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './App.css';

function App() {
  const [typedText, setTypedText] = useState('');
  const [lastTypedKey, setLastTypedKey] = useState('');
  const [keyPresses, setKeyPresses] = useState([]);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const canvasRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // QWERTY keyboard layout
  const keyboardLayout = useMemo(() => [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
  ], []);

  // Get key position for drawing lines
  const getKeyPosition = useCallback((key) => {
    for (let rowIndex = 0; rowIndex < keyboardLayout.length; rowIndex++) {
      const colIndex = keyboardLayout[rowIndex].indexOf(key.toUpperCase());
      if (colIndex !== -1) {
        return { row: rowIndex, col: colIndex };
      }
    }
    return null;
  }, [keyboardLayout]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (event) => {
      const key = event.key.toUpperCase();
      if (keyboardLayout.flat().includes(key) || key === ' ') {
        setTypedText(prev => prev + event.key);
        setLastTypedKey(key);
        setIsTyping(true);
        setShowKeyboard(true);
        
        // Clear previous timeout
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        
        // Set timeout to hide keyboard after stopping typing
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          setShowKeyboard(false);
        }, 2000); // Hide after 2 seconds of inactivity
        
        // Add key press with timestamp
        const newKeyPress = {
          key: key,
          timestamp: Date.now(),
          id: Math.random().toString(36).substr(2, 9)
        };
        setKeyPresses(prev => [...prev, newKeyPress]);
      } else if (event.key === 'Backspace') {
        setTypedText(prev => {
          const newText = prev.slice(0, -1);
          // Always sync keyPresses with the actual text length
          setKeyPresses(prevKeys => prevKeys.slice(0, newText.length));
          return newText;
        });
        setLastTypedKey('');
        setIsTyping(true);
        setShowKeyboard(true);
        
        // Clear previous timeout
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        
        // Set timeout to hide keyboard after stopping typing
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          setShowKeyboard(false);
        }, 2000); // Hide after 2 seconds of inactivity
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [keyboardLayout]);

  // Draw connecting lines between recent key presses
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Only draw if we have at least 2 key presses
    if (keyPresses.length < 2) return;
    
    // Draw lines between ALL consecutive key presses
    for (let i = 0; i < keyPresses.length - 1; i++) {
      const currentKey = keyPresses[i];
      const nextKey = keyPresses[i + 1];
      
      const currentPos = getKeyPosition(currentKey.key);
      const nextPos = getKeyPosition(nextKey.key);
      
      if (currentPos && nextPos) {
        // Calculate positions on the virtual keyboard
        const keyWidth = 60;
        const keyHeight = 60;
        const keyGap = 10;
        
        const startX = currentPos.col * (keyWidth + keyGap) + keyWidth / 2 + (currentPos.row === 1 ? 30 : currentPos.row === 2 ? 60 : 0);
        const startY = currentPos.row * (keyHeight + keyGap) + keyHeight / 2;
        
        const endX = nextPos.col * (keyWidth + keyGap) + keyWidth / 2 + (nextPos.row === 1 ? 30 : nextPos.row === 2 ? 60 : 0);
        const endY = nextPos.row * (keyHeight + keyGap) + keyHeight / 2;
        
        // Draw line with fade effect based on position in sequence
        const totalLines = keyPresses.length - 1;
        const opacity = Math.max(0.3, 1 - (i / Math.max(totalLines, 10)) * 0.7);
        
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
    }
  }, [keyPresses, getKeyPosition]);

  return (
    <div className="App">
      <div className="container">
        <h1 className="title">Typing Aura</h1>
        
        <div className="typed-text">
          {typedText || "Start typing to see the magic..."}
        </div>
        
        <div className="keyboard-container">
          <canvas 
            ref={canvasRef}
            className="connection-canvas"
            width="700"
            height="250"
          />
          
          <div className={`keyboard ${showKeyboard ? 'keyboard-visible' : 'keyboard-hidden'}`}>
            {keyboardLayout.map((row, rowIndex) => (
              <div key={rowIndex} className={`keyboard-row row-${rowIndex}`}>
                {row.map((key) => (
                  <div
                    key={key}
                    className={`key ${lastTypedKey === key ? 'active' : ''}`}
                  >
                    {key}
                  </div>
                ))}
              </div>
            ))}
            
            <div className="keyboard-row space-row">
              <div className={`key space-key ${lastTypedKey === ' ' ? 'active' : ''}`}>
                SPACE
              </div>
            </div>
          </div>
        </div>
        
        <div className="instructions">
          Start typing to see the visualization in action
        </div>
      </div>
    </div>
  );
}

export default App;
