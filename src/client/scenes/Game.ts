import { Scene } from 'phaser';
import * as Phaser from 'phaser';
import type { LevelConfig, WinResponse } from '../../shared/api';

export class Game extends Scene {
  ball!: Phaser.Physics.Matter.Image;
  target!: Phaser.Physics.Matter.Image;
  isSimulating: boolean = false;
  hasWon: boolean = false;
  totalSolvesText!: Phaser.GameObjects.Text;
  
  // Neon Cyberpunk Colors
  neonPink = 0xff007f;
  neonCyan = 0x00f3ff;
  neonYellow = 0xffea00;
  neonGreen = 0x39ff14;
  darkBg = 0x090514;

  constructor() {
    super('Game');
  }

  create() {
    this.isSimulating = false;
    this.hasWon = false;

    // Synthwave dark background
    this.cameras.main.setBackgroundColor(this.darkBg);

    // Draw a subtle synthwave grid
    const gridGraphics = this.add.graphics();
    gridGraphics.lineStyle(2, 0x1d1135, 0.8);
    for (let x = 0; x <= 1024; x += 64) {
      gridGraphics.moveTo(x, 0);
      gridGraphics.lineTo(x, 768);
    }
    for (let y = 0; y <= 768; y += 64) {
      gridGraphics.moveTo(0, y);
      gridGraphics.lineTo(1024, y);
    }
    gridGraphics.strokePath();

    // UI title text
    this.add.text(512, 50, 'NEON REACTION', {
      fontFamily: '"Courier New", Courier, monospace', fontSize: 56, color: '#00f3ff', fontStyle: 'bold'
    }).setOrigin(0.5).setShadow(0, 0, '#00f3ff', 20, true, true);

    const playBtn = this.add.text(512, 130, '> INIT_SEQUENCE', {
      fontFamily: '"Courier New", Courier, monospace', fontSize: 24, color: '#39ff14', backgroundColor: '#111111',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setShadow(0, 0, '#39ff14', 10, true, true);

    playBtn.on('pointerdown', () => {
      this.isSimulating = true;
      this.matter.world.resume();
      playBtn.setVisible(false);
    });

    // Pause physics initially
    this.matter.world.pause();
    this.matter.world.setBounds(0, 0, 1024, 768, 50, true, true, false, true);

    // Create a circular graphics texture for the ball if it doesn't exist
    if (!this.textures.exists('neon-ball')) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0xffffff, 1);
      graphics.fillCircle(20, 20, 20);
      graphics.generateTexture('neon-ball', 40, 40);
      graphics.destroy();
    }

    // Show loading text while fetching Devvit backend data
    this.add.text(512, 384, 'LOADING DB FROM REDDIT...', {
      fontFamily: '"Courier New", Courier, monospace', fontSize: 24, color: '#00f3ff'
    }).setOrigin(0.5).setName('loadingText');

    this.fetchLevelData();
  }

  async fetchLevelData() {
    try {
      const response = await fetch('/api/level');
      if (!response.ok) throw new Error('API Error');
      const data: LevelConfig = await response.json();

      this.children.getByName('loadingText')?.destroy();
      this.initLevel(data);
    } catch (e) {
      console.error(e);
      this.add.text(512, 384, 'ERROR LOADING BACKEND DATA', { color: '#ff0000' }).setOrigin(0.5);
    }
  }

  initLevel(data: LevelConfig) {
    // Show solves
    this.totalSolvesText = this.add.text(20, 20, `GLOBAL SOLVES: ${data.totalSolves}`, {
      fontFamily: '"Courier New", Courier, monospace', fontSize: 18, color: '#ffea00'
    }).setShadow(0, 0, '#ffea00', 5, true, true);

    // Create the neon ball using DB config
    this.ball = this.matter.add.image(data.ballStartX, data.ballStartY, 'neon-ball', undefined, { shape: 'circle', mass: 1, restitution: 0.9, friction: 0.005 })
        .setTint(this.neonYellow)
        .setBlendMode(Phaser.BlendModes.ADD);
    
    // Add particle trail to the ball
    const particles = this.add.particles(0, 0, 'neon-ball', {
      speed: 0,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.5, end: 0 },
      blendMode: 'ADD',
      tint: this.neonYellow,
      lifespan: 400
    });
    particles.startFollow(this.ball);

    // Create the neon target using DB config
    this.target = this.matter.add.image(data.targetX, data.targetY, 'neon-ball', undefined, { isStatic: true, isSensor: true })
        .setDisplaySize(80, 80)
        .setTint(this.neonGreen)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.6);

    // Pulsate target
    this.tweens.add({
      targets: this.target,
      scale: 2.2,
      alpha: 1,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Create cyberpunk glowing ramps from DB config
    if (data.ramps) {
      data.ramps.forEach(r => {
        this.createDraggableRamp(r.x, r.y, r.width, r.height, r.angle, r.color, r.bouncy);
      });
    }

    // Create windmills from DB config
    if (data.windmills) {
      data.windmills.forEach(w => {
        this.createWindmill(w.x, w.y, w.width, w.height, w.color);
      });
    }

    // Collision Logic
    this.matter.world.on('collisionstart', (event: any) => {
      event.pairs.forEach((pair: any) => {
        if (!this.hasWon && ((pair.bodyA === this.ball.body && pair.bodyB === this.target.body) || 
            (pair.bodyB === this.ball.body && pair.bodyA === this.target.body))) {
          
          this.hasWon = true;
          this.ball.setStatic(true);
          
          // Trigger intense screen shake
          this.cameras.main.shake(500, 0.03);

          // Confetti Explosion
          const confetti = this.add.particles(this.target.x, this.target.y, 'neon-ball', {
            speed: { min: 200, max: 600 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.3, end: 0 },
            blendMode: 'ADD',
            tint: [this.neonPink, this.neonCyan, this.neonYellow, this.neonGreen],
            lifespan: 2000,
            quantity: 150,
            gravityY: 800
          });
          confetti.explode();

          // Victory text
          const victoryText = this.add.text(512, 384, 'SYSTEM OVERRIDE\nSAVING TO REDIS...', {
            fontFamily: '"Courier New", Courier, monospace', fontSize: 64, color: '#39ff14', fontStyle: 'bold', align: 'center'
          }).setOrigin(0.5).setShadow(0, 0, '#39ff14', 30, true, true);

          this.recordVictory(victoryText);
        }
      });
    });

    // Add a reset button
    const resetBtn = this.add.text(900, 50, 'RESET', {
      fontFamily: '"Courier New", Courier, monospace', fontSize: 20, color: '#ff007f', backgroundColor: '#111111',
      padding: { x: 15, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setShadow(0, 0, '#ff007f', 10, true, true);

    resetBtn.on('pointerdown', () => {
      this.scene.restart();
    });
  }

  async recordVictory(victoryText: Phaser.GameObjects.Text) {
    try {
      const response = await fetch('/api/win', { method: 'POST' });
      const data: WinResponse = await response.json();

      victoryText.setText('SYSTEM OVERRIDE\nREDIS DB UPDATED!');
      this.totalSolvesText.setText(`GLOBAL SOLVES: ${data.totalSolves}`);
    } catch (e) {
      console.error(e);
      victoryText.setText('SYSTEM OVERRIDE\n(DB ERROR)');
    }
  }

  createWindmill(x: number, y: number, width: number, height: number, color: number) {
    // Create physical body
    const mill = this.matter.add.rectangle(x, y, width, height, {
      friction: 0.05,
      frictionAir: 0.01,
      mass: 5
    });

    // Pin it to the background using a constraint
    this.matter.add.worldConstraint(mill, 0, 1, {
      pointA: { x: x, y: y },
      pointB: { x: 0, y: 0 }
    });

    // Visuals
    const rect = this.add.rectangle(x, y, width, height, color);
    rect.setBlendMode(Phaser.BlendModes.ADD);
    
    // Outer glow
    const glow = this.add.rectangle(x, y, width + 10, height + 10, color, 0.4);
    glow.setBlendMode(Phaser.BlendModes.ADD);

    // Sync visuals with physics in the update loop
    this.events.on('update', () => {
      rect.setPosition(mill.position.x, mill.position.y);
      rect.setRotation(mill.angle);
      glow.setPosition(mill.position.x, mill.position.y);
      glow.setRotation(mill.angle);
    });
  }

  createDraggableRamp(x: number, y: number, width: number, height: number, angle: number, color: number, bouncy: boolean) {
    const ramp = this.matter.add.rectangle(x, y, width, height, { 
      isStatic: true, 
      angle: angle,
      restitution: bouncy ? 1.5 : 0 // Extremely bouncy if flag is true
    });
    
    // Core bright line
    const rect = this.add.rectangle(x, y, width, height, color);
    rect.setRotation(angle);
    rect.setBlendMode(Phaser.BlendModes.ADD);
    
    // Outer glow using a larger semi-transparent rectangle
    const glow = this.add.rectangle(x, y, width + 10, height + 10, color, 0.4);
    glow.setRotation(angle);
    glow.setBlendMode(Phaser.BlendModes.ADD);

    // Make it draggable
    rect.setInteractive({ useHandCursor: true });
    this.input.setDraggable(rect);

    rect.on('drag', (pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (!this.isSimulating) {
        rect.setPosition(dragX, dragY);
        glow.setPosition(dragX, dragY);
        this.matter.body.setPosition(ramp, { x: dragX, y: dragY });
      }
    });
  }
}
