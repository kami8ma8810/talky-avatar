import { IAvatarRenderer, Emotion, MouthShape, CharacterId, CharacterData, SpriteMap } from './IAvatarRenderer';

export class Canvas2DRenderer implements IAvatarRenderer {
    private canvas: HTMLCanvasElement | null = null;
    private ctx: CanvasRenderingContext2D | null = null;
    private characterData: CharacterData | null = null;
    private atlasImage: HTMLImageElement | null = null;
    private spriteMap: SpriteMap;
    
    private currentMouth: MouthShape = 'close';
    private currentEmotion: Emotion = 'neutral';
    private eyeState: 'open' | 'close' = 'open';
    
    private blinkTimer = 0;
    private nextBlinkTime = 0;
    private idleTime = 0;
    private idleOffsetY = 0;
    
    private readonly TILE_SIZE = 64;
    private readonly CANVAS_WIDTH = 400;
    private readonly CANVAS_HEIGHT = 400;
    private readonly BLINK_DURATION = 120;
    private readonly MIN_BLINK_INTERVAL = 2200;
    private readonly MAX_BLINK_INTERVAL = 4000;
    private readonly IDLE_PERIOD = 3500;
    private readonly IDLE_AMPLITUDE = 1.5;

    constructor() {
        this.spriteMap = this.createSpriteMap();
        this.scheduleNextBlink();
    }

    private createSpriteMap(): SpriteMap {
        const ts = this.TILE_SIZE;
        return {
            mouth: {
                'close': { x: 0, y: 0, w: ts, h: ts },
                'A': { x: ts, y: 0, w: ts, h: ts },
                'I': { x: ts * 2, y: 0, w: ts, h: ts },
                'U': { x: ts * 3, y: 0, w: ts, h: ts },
                'E': { x: ts * 4, y: 0, w: ts, h: ts },
                'O': { x: ts * 5, y: 0, w: ts, h: ts }
            },
            eye: {
                'open': { x: 0, y: ts, w: ts, h: ts },
                'close': { x: ts, y: ts, w: ts, h: ts }
            },
            brow: {
                'neutral': { x: 0, y: ts * 2, w: ts, h: ts },
                'happy': { x: ts, y: ts * 2, w: ts, h: ts },
                'sad': { x: ts * 2, y: ts * 2, w: ts, h: ts },
                'angry': { x: ts * 3, y: ts * 2, w: ts, h: ts },
                'surprised': { x: ts * 4, y: ts * 2, w: ts, h: ts }
            }
        };
    }

    async mount(root: HTMLElement): Promise<void> {
        this.canvas = root.querySelector('#avatar-canvas') as HTMLCanvasElement;
        if (!this.canvas) {
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'avatar-canvas';
            this.canvas.width = this.CANVAS_WIDTH;
            this.canvas.height = this.CANVAS_HEIGHT;
            root.appendChild(this.canvas);
        }

        this.ctx = this.canvas.getContext('2d');
        if (!this.ctx) {
            throw new Error('Failed to get 2D context');
        }

        this.ctx.imageSmoothingEnabled = false;
    }

    async setCharacter(id: CharacterId): Promise<void> {
        // For Canvas2DRenderer, this now does nothing since we're using ProceduralAvatarRenderer
        // This method is kept for interface compatibility
        console.log(`Canvas2DRenderer: setCharacter called with ${id}`);
    }

    setMouth(shape: MouthShape, _strength: number = 1): void {
        this.currentMouth = shape;
    }

    setEmotion(emotion: Emotion, _intensity: number = 1): void {
        this.currentEmotion = emotion;
    }

    blink(): void {
        this.eyeState = 'close';
        this.blinkTimer = this.BLINK_DURATION;
    }

    update(dtMs: number): void {
        this.updateBlink(dtMs);
        this.updateIdle(dtMs);
        this.render();
    }

    private updateBlink(dtMs: number): void {
        if (this.blinkTimer > 0) {
            this.blinkTimer -= dtMs;
            if (this.blinkTimer <= 0) {
                this.eyeState = 'open';
                this.scheduleNextBlink();
            }
        } else {
            this.nextBlinkTime -= dtMs;
            if (this.nextBlinkTime <= 0) {
                this.blink();
            }
        }
    }

    private scheduleNextBlink(): void {
        this.nextBlinkTime = this.MIN_BLINK_INTERVAL + 
            Math.random() * (this.MAX_BLINK_INTERVAL - this.MIN_BLINK_INTERVAL);
    }

    private updateIdle(dtMs: number): void {
        this.idleTime += dtMs;
        const phase = (this.idleTime / this.IDLE_PERIOD) * Math.PI * 2;
        this.idleOffsetY = Math.sin(phase) * this.IDLE_AMPLITUDE;
    }

    private render(): void {
        if (!this.ctx || !this.atlasImage || !this.characterData) return;

        this.ctx.clearRect(0, 0, this.CANVAS_WIDTH, this.CANVAS_HEIGHT);

        const centerX = this.CANVAS_WIDTH / 2;
        const centerY = this.CANVAS_HEIGHT / 2 + this.idleOffsetY;
        const scale = this.characterData.scale * 3;

        this.drawSprite('brow', this.currentEmotion, 
            centerX, centerY + this.characterData.offsets.browY * scale, scale);
        
        this.drawSprite('eye', this.eyeState, 
            centerX - 30 * scale, centerY + this.characterData.offsets.eyeY * scale, scale);
        this.drawSprite('eye', this.eyeState, 
            centerX + 30 * scale, centerY + this.characterData.offsets.eyeY * scale, scale);
        
        this.drawSprite('mouth', this.currentMouth, 
            centerX, centerY + this.characterData.offsets.mouthY * scale, scale);
    }

    private drawSprite(
        type: 'mouth' | 'eye' | 'brow',
        state: string,
        x: number,
        y: number,
        scale: number
    ): void {
        if (!this.ctx || !this.atlasImage) return;

        let sprite: { x: number; y: number; w: number; h: number } | undefined;
        
        if (type === 'mouth') {
            sprite = this.spriteMap.mouth[state as MouthShape];
        } else if (type === 'eye') {
            sprite = this.spriteMap.eye[state as 'open' | 'close'];
        } else if (type === 'brow') {
            sprite = this.spriteMap.brow[state as Emotion];
        }

        if (!sprite) return;

        const drawWidth = sprite.w * scale;
        const drawHeight = sprite.h * scale;

        this.ctx.drawImage(
            this.atlasImage,
            sprite.x, sprite.y, sprite.w, sprite.h,
            x - drawWidth / 2, y - drawHeight / 2, drawWidth, drawHeight
        );
    }

    dispose(): void {
        this.canvas = null;
        this.ctx = null;
        this.atlasImage = null;
        this.characterData = null;
    }
}