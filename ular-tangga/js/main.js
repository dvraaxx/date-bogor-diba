import { renderBoard } from './board.js';
import { initSound } from './sound.js';
import { initGame } from './game.js';
import { initSetup, showSetup } from './setup.js';

renderBoard();
initSound();
initGame();
initSetup();
showSetup();
