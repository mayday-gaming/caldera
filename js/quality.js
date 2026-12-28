// Qualità adattiva. Scende di livello solo se serve davvero: un tetto di fotogrammi
// imposto dal browser (risparmio energetico) non migliora scendendo, quindi si torna su.
const SLOW = 27, GAIN = .88, LAST = 3;
export class Quality {
  constructor(apply) { this.apply = apply; this.level = 0; this.before = null; this.cap = null; }
  sample(ms) {
    if (this.before !== null) { // verifica dell'ultima discesa
      const before = this.before; this.before = null;
      if (ms > before * GAIN) { this.cap = ms; this.set(this.level - 1); return; }
    }
    const limit = this.cap === null ? SLOW : Math.max(SLOW, this.cap * 1.35);
    if (ms > limit && this.level < LAST) { this.before = ms; this.set(this.level + 1); }
  }
  set(level) { this.level = level; this.apply(level); }
}
