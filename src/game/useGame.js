import { useCallback, useEffect, useRef } from 'react';
import { createInitialState, render, toHudSnapshot, update } from './engine';
import { createInput } from './entities';
import { playSound } from './sounds';

const MAX_DT_MS = 50;

// Evento do engine -> nome do arquivo de som.
const EVENT_SOUNDS = {
  gameStart: 'game-start',
  enemyKill: 'enemy-kill',
  death: 'death',
  shoot: 'shoot',
  dualLost: 'enemy-kill', // a 2ª nave explodiu
};

// Toca os sons dos eventos do frame e esvazia a fila.
// Devolve quantos inimigos foram abatidos neste frame (para as conquistas).
function flushEvents(state) {
  let kills = 0;
  for (const event of state.events) {
    if (event === 'enemyKill') kills += 1;
    const sound = EVENT_SOUNDS[event];
    if (sound) playSound(sound);
  }
  state.events.length = 0;
  return kills;
}

function keyToAction(code) {
  switch (code) {
    case 'ArrowLeft':
    case 'KeyA':
      return 'left';
    case 'ArrowRight':
    case 'KeyD':
      return 'right';
    case 'Space':
      return 'shoot';
    case 'Escape':
      return 'pause';
    default:
      return null;
  }
}

export function useGame({ onHudChange, difficulty = 'easy' }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const inputRef = useRef(createInput());
  const lastHudRef = useRef(null);
  // Inimigos abatidos na partida atual (vai no snapshot do HUD).
  const killsRef = useRef(0);
  // A dificuldade vale para a partida inteira (inclusive ao reiniciar).
  const difficultyRef = useRef(difficulty);

  if (stateRef.current === null) {
    stateRef.current = createInitialState(1, difficultyRef.current);
  }

  const onHudChangeRef = useRef(onHudChange);
  useEffect(() => {
    onHudChangeRef.current = onHudChange;
  }, [onHudChange]);

  const pushHudIfChanged = useCallback(() => {
    const next = { ...toHudSnapshot(stateRef.current), kills: killsRef.current };
    const prev = lastHudRef.current;
    if (
      !prev ||
      prev.score !== next.score ||
      prev.lives !== next.lives ||
      prev.status !== next.status ||
      prev.stage !== next.stage ||
      prev.isChallengeStage !== next.isChallengeStage ||
      // O cronômetro só atualiza o HUD quando o segundo muda
      // (evita re-render do React a cada frame).
      Math.floor(prev.elapsedMs / 1000) !== Math.floor(next.elapsedMs / 1000)
    ) {
      lastHudRef.current = next;
      onHudChangeRef.current(next);
    }
  }, []);

  const restart = useCallback(() => {
    stateRef.current = createInitialState(1, difficultyRef.current);
    inputRef.current = createInput();
    killsRef.current = 0;
    lastHudRef.current = null; // Força atualização
    pushHudIfChanged();
  }, [pushHudIfChanged]);

  // Entrada vinda dos controles de toque (mesmo input do teclado).
  const setInput = useCallback((action, value) => {
    inputRef.current[action] = value;
  }, []);

  const togglePause = useCallback(() => {
    const state = stateRef.current;
    if (state.status === 'playing') {
      state.status = 'paused';
    } else if (state.status === 'paused') {
      state.status = 'playing';
    }
    pushHudIfChanged();
  }, [pushHudIfChanged]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const handleKeyDown = (e) => {
      const action = keyToAction(e.code);
      if (!action) return;
      e.preventDefault();

      if (action === 'pause') {
        if (e.repeat) return;
        const state = stateRef.current;
        if (state.status === 'playing') {
          state.status = 'paused';
        } else if (state.status === 'paused') {
          state.status = 'playing';
        }
        pushHudIfChanged();
        return;
      }

      inputRef.current[action] = true;
    };

    const handleKeyUp = (e) => {
      const action = keyToAction(e.code);
      if (!action) return;
      inputRef.current[action] = false;
    };

    const handleBlur = () => {
      inputRef.current = createInput();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    let rafId = 0;
    let lastTime = null;

    const frame = (now) => {
      const dtMs = lastTime === null ? 0 : Math.min(now - lastTime, MAX_DT_MS);
      lastTime = now;

      const state = stateRef.current;
      update(state, inputRef.current, dtMs, now);
      render(ctx, state);
      killsRef.current += flushEvents(state);
      pushHudIfChanged();

      rafId = requestAnimationFrame(frame);
    };

    pushHudIfChanged();
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [pushHudIfChanged]);

  return { canvasRef, restart, togglePause, setInput };
}