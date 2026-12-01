import React, { useCallback, useEffect, useState } from 'react';
import { Delete, RotateCcw } from 'lucide-react';

export default function ApologyGate({ onUnlock, onBack }) {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState('idle');

  const addDigit = useCallback((digit) => {
    if (status === 'success' || pin.length >= 4) return;
    const nextPin = `${pin}${digit}`;
    setPin(nextPin);
    if (nextPin.length === 4) {
      if (nextPin === '1212') {
        setStatus('success');
        navigator.vibrate?.([40, 50, 60]);
        window.setTimeout(onUnlock, 700);
      } else {
        setStatus('error');
        navigator.vibrate?.([60, 40, 60]);
        window.setTimeout(() => {
          setPin('');
          setStatus('idle');
        }, 650);
      }
    }
  }, [pin, status, onUnlock]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (/^[0-9]$/.test(event.key)) addDigit(event.key);
      if (event.key === 'Backspace') setPin((value) => value.slice(0, -1));
      if (event.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addDigit, onBack]);

  return (
    <main className="apology-gate" aria-label="Secret apology entry">
      <button type="button" className="apology-back" onClick={onBack}>← Wapas</button>
      <section className={`apology-gate-card ${status === 'error' ? 'apology-shake' : ''}`}>
        <div className="apology-gate-flower" aria-hidden="true">🌷</div>
        <h1>Ek aur chhoti si baat, Tamanna...</h1>
        <p>Yeh surprise thoda different hai.</p>
        <div className="apology-pin-row" aria-label={`${pin.length} of 4 digits entered`}>
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className={pin[index] ? 'filled' : ''}>
              {pin[index] ? '•' : ''}
            </span>
          ))}
        </div>
        <p className="apology-pin-status" role="status">
          {status === 'error' ? 'Code match nahi hua, phir try kar lijiye.' : status === 'success' ? 'Thoda sa rukna... 🌿' : ''}
        </p>
        <div className="apology-keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button type="button" key={digit} onClick={() => addDigit(digit)}>{digit}</button>
          ))}
          <button type="button" aria-label="Clear" onClick={() => setPin('')}><RotateCcw size={18} /></button>
          <button type="button" onClick={() => addDigit('0')}>0</button>
          <button type="button" aria-label="Backspace" onClick={() => setPin((value) => value.slice(0, -1))}><Delete size={20} /></button>
        </div>
      </section>
    </main>
  );
}
