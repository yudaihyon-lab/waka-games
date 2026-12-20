
/* Paper Adventurer: approved walk V5 + run V6.
 * Dependency-free browser/Canvas player. Coordinates are anchor X and ground Y.
 * This component renders animation only; the game controls input, movement and collisions.
 */
(() => {
  'use strict';
  const configs = Object.freeze({
    walk: Object.freeze({ file: 'Paper_Adventurer_Walk_V5_Sheet.png', seconds: 1.12, stance: .58, stride: 60, anchorX: 277 }),
    run: Object.freeze({ file: 'Paper_Adventurer_Run_V6_Sheet.png', seconds: .64, stance: .39, stride: 100, anchorX: 255 })
  });
  const embeddedWalk = "assets/walk.webp";
  const embeddedRun = "assets/run.webp";
  document.documentElement.style.setProperty("--hero-sheet", "url("+embeddedWalk+")");
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Unable to load ' + src));
      image.src = src;
    });
  }
  class PaperAdventurerMotion {
    static async create(assetFolder = 'assets/') {
      const folder = assetFolder.replace(/\/?$/, '/');
      const [walk, run] = await Promise.all([
        loadImage(embeddedWalk),
        loadImage(embeddedRun)
      ]);
      return new PaperAdventurerMotion({ walk, run });
    }
    constructor(images) {
      this.images = images;
      this.mode = 'walk';
      this.phase = 0;
      this.paused = false;
    }
    setMode(mode, reset = true) {
      if (!Object.prototype.hasOwnProperty.call(configs, mode)) throw new Error('Unknown motion: ' + mode);
      if (this.mode !== mode) {
        this.mode = mode;
        if (reset) this.phase = 0;
      }
      return this;
    }
    update(deltaSeconds, playbackRate = 1) {
      if (this.paused || !Number.isFinite(deltaSeconds) || !Number.isFinite(playbackRate)) return;
      this.phase = (this.phase + Math.max(0, deltaSeconds) * Math.max(0, playbackRate) / configs[this.mode].seconds) % 1;
    }
    get frameIndex() {
      return Math.min(15, Math.floor(this.phase * 16));
    }
    setFrame(index) {
      const integer = Math.trunc(Number(index));
      if (!Number.isFinite(integer)) return;
      this.phase = ((integer % 16 + 16) % 16) / 16;
    }
    recommendedSpeed(scale = 1, playbackRate = 1) {
      const c = configs[this.mode];
      return (2 * c.stride / c.stance) / c.seconds * Math.abs(scale) * Math.max(0, playbackRate);
    }
    draw(ctx, anchorX, groundY, scale = 1, direction = 1) {
      if (!Number.isFinite(scale) || scale <= 0) return;
      const config = configs[this.mode], f = this.frameIndex;
      ctx.save();
      ctx.translate(anchorX, groundY);
      ctx.scale(direction < 0 ? -1 : 1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(
        this.images[this.mode], (f % 4) * 512, Math.floor(f / 4) * 512, 512, 512,
        -config.anchorX * scale, -489 * scale, 512 * scale, 512 * scale
      );
      ctx.restore();
    }
  }
  window.PaperAdventurerMotion = PaperAdventurerMotion;
})();

