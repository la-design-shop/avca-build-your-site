import { loadSettings } from './settings.js';

// The settings decide the sport, the steps and the copy, so they come first (1.5 s at most).
loadSettings().then(() => import('./app.js'));
