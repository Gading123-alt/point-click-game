// The dialogue bar: a speaker name and a line typed out letter by letter.
// Clicking skips the typing; a second click dismisses the line.
import { DIALOGUE_CHARS_PER_SECOND } from './config.js';

export function createDialogue() {
  return { speaker: '', text: '', shown: 0, active: false, done: false };
}

export function say(dialogue, speaker, text) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.shown = 0;
  dialogue.active = true;
  dialogue.done = false;
}

export function updateDialogue(dialogue, dt) {
  if (!dialogue.active || dialogue.done) return;
  dialogue.shown += DIALOGUE_CHARS_PER_SECOND * dt;
  if (dialogue.shown >= dialogue.text.length) {
    dialogue.shown = dialogue.text.length;
    dialogue.done = true;
  }
}

export function clickDialogue(dialogue) {
  if (!dialogue.active) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.text.length;
    dialogue.done = true;
    return true;
  }
  dialogue.active = false;
  return true;
}

export function visibleText(dialogue) {
  return dialogue.text.slice(0, Math.floor(dialogue.shown));
}
