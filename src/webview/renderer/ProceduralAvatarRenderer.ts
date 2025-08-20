import { IAvatarRenderer, Emotion, MouthShape, CharacterId } from './IAvatarRenderer';

interface CharacterStyle {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    eyeColor: string;
    hairStyle: 'short' | 'long' | 'bald' | 'spiky' | 'ponytail';
    faceShape: 'round' | 'square' | 'oval';
    hasGlasses?: boolean;
    isRobot?: boolean;
}

export class ProceduralAvatarRenderer implements IAvatarRenderer {
    private canvas: HTMLCanvasElement | null = null;
    private ctx: CanvasRenderingContext2D | null = null;
    private pixelSize = 4;
    
    private currentMouth: MouthShape = 'close';
    private currentEmotion: Emotion = 'neutral';
    private eyeState: 'open' | 'close' = 'open';
    private currentCharacter: CharacterId = 'male1';
    
    private blinkTimer = 0;
    private nextBlinkTime = 0;
    private idleTime = 0;
    private idleOffsetY = 0;
    
    private readonly CANVAS_WIDTH = 400;
    private readonly CANVAS_HEIGHT = 400;
    private readonly BLINK_DURATION = 120;
    private readonly MIN_BLINK_INTERVAL = 2200;
    private readonly MAX_BLINK_INTERVAL = 4000;
    private readonly IDLE_PERIOD = 3500;
    private readonly IDLE_AMPLITUDE = 1.5;

    private characterStyles: Record<CharacterId, CharacterStyle> = {
        'male1': {
            primaryColor: '#f0c7a8',
            secondaryColor: '#3b3b3b',
            accentColor: '#2da1ff',
            eyeColor: '#333333',
            hairStyle: 'short',
            faceShape: 'oval'
        },
        'male2': {
            primaryColor: '#efc5a6',
            secondaryColor: '#f5d34f',
            accentColor: '#ff3ea5',
            eyeColor: '#4a90e2',
            hairStyle: 'spiky',
            faceShape: 'square'
        },
        'female1': {
            primaryColor: '#f6d2c3',
            secondaryColor: '#8a67ff',
            accentColor: '#ff7ab6',
            eyeColor: '#8b4513',
            hairStyle: 'long',
            faceShape: 'round'
        },
        'female2': {
            primaryColor: '#f0cdbd',
            secondaryColor: '#1c1c1c',
            accentColor: '#5cc2b5',
            eyeColor: '#2f4f4f',
            hairStyle: 'ponytail',
            faceShape: 'oval'
        },
        'robot': {
            primaryColor: '#9aa3ad',
            secondaryColor: '#4a5568',
            accentColor: '#36d9ff',
            eyeColor: '#00ffd9',
            hairStyle: 'bald',
            faceShape: 'square',
            isRobot: true
        }
    };

    constructor() {
        this.scheduleNextBlink();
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
        this.currentCharacter = id;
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
        if (!this.ctx) return;

        const style = this.characterStyles[this.currentCharacter];
        
        // Clear canvas
        this.ctx.fillStyle = '#0b0f14';
        this.ctx.fillRect(0, 0, this.CANVAS_WIDTH, this.CANVAS_HEIGHT);

        const centerX = this.CANVAS_WIDTH / 2;
        const centerY = this.CANVAS_HEIGHT / 2 + this.idleOffsetY;

        // Draw procedurally generated avatar
        this.drawPixelAvatar(centerX, centerY, style);
    }

    private drawPixelAvatar(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        const offsetY = Math.floor(this.idleOffsetY);

        // Draw face
        this.drawFace(x, y + offsetY, style);

        // Draw hair
        this.drawHair(x, y + offsetY - 40 * size, style);

        // Draw eyes
        this.drawEyes(x, y + offsetY - 10 * size, style);

        // Draw eyebrows based on emotion
        this.drawEyebrows(x, y + offsetY - 20 * size, style);

        // Draw mouth
        this.drawMouth(x, y + offsetY + 10 * size, style);

        // Draw accessories (glasses, robot parts, etc.)
        if (style.hasGlasses) {
            this.drawGlasses(x, y + offsetY - 10 * size);
        }

        if (style.isRobot) {
            this.drawRobotParts(x, y + offsetY, style);
        }
    }

    private drawFace(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        this.ctx.fillStyle = style.primaryColor;

        // Face shape based on style
        switch (style.faceShape) {
            case 'round':
                this.drawCircle(x, y, 25 * size, style.primaryColor);
                break;
            case 'square':
                this.ctx.fillRect(x - 25 * size, y - 25 * size, 50 * size, 50 * size);
                break;
            case 'oval':
                this.drawOval(x, y, 25 * size, 30 * size, style.primaryColor);
                break;
        }
    }

    private drawHair(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        this.ctx.fillStyle = style.secondaryColor;

        switch (style.hairStyle) {
            case 'short':
                // Simple short hair
                this.ctx.fillRect(x - 26 * size, y - 5 * size, 52 * size, 20 * size);
                this.ctx.fillRect(x - 23 * size, y - 8 * size, 46 * size, 3 * size);
                break;
            case 'long':
                // Long hair
                this.ctx.fillRect(x - 30 * size, y - 5 * size, 60 * size, 25 * size);
                this.ctx.fillRect(x - 28 * size, y + 20 * size, 10 * size, 20 * size);
                this.ctx.fillRect(x + 18 * size, y + 20 * size, 10 * size, 20 * size);
                break;
            case 'spiky':
                // Spiky hair
                for (let i = -5; i <= 5; i++) {
                    const height = 15 + Math.abs(i) * 2;
                    this.ctx.fillRect(x + i * 5 * size, y - height * size, 4 * size, height * size);
                }
                break;
            case 'ponytail':
                // Ponytail
                this.ctx.fillRect(x - 26 * size, y - 5 * size, 52 * size, 15 * size);
                this.ctx.fillRect(x + 20 * size, y, 15 * size, 30 * size);
                break;
            case 'bald':
                // No hair for robot
                break;
        }
    }

    private drawEyes(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        const eyeColor = this.eyeState === 'open' ? style.eyeColor : style.primaryColor;

        if (style.isRobot) {
            // Robot LED eyes
            const glowColor = this.eyeState === 'open' ? style.eyeColor : '#333333';
            this.ctx.fillStyle = glowColor;
            
            // Left eye
            this.ctx.fillRect(x - 15 * size, y, 8 * size, 8 * size);
            // Right eye
            this.ctx.fillRect(x + 7 * size, y, 8 * size, 8 * size);

            if (this.eyeState === 'open') {
                // Add glow effect
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = glowColor;
                this.ctx.fillRect(x - 14 * size, y + size, 6 * size, 6 * size);
                this.ctx.fillRect(x + 8 * size, y + size, 6 * size, 6 * size);
                this.ctx.shadowBlur = 0;
            }
        } else {
            // Normal eyes
            this.ctx.fillStyle = '#ffffff';
            
            // Eye whites
            this.ctx.fillRect(x - 15 * size, y, 10 * size, 10 * size);
            this.ctx.fillRect(x + 5 * size, y, 10 * size, 10 * size);

            if (this.eyeState === 'open') {
                // Pupils
                this.ctx.fillStyle = eyeColor;
                this.ctx.fillRect(x - 12 * size, y + 2 * size, 6 * size, 6 * size);
                this.ctx.fillRect(x + 6 * size, y + 2 * size, 6 * size, 6 * size);
            } else {
                // Closed eyes
                this.ctx.fillStyle = style.primaryColor;
                this.ctx.fillRect(x - 15 * size, y + 4 * size, 10 * size, 2 * size);
                this.ctx.fillRect(x + 5 * size, y + 4 * size, 10 * size, 2 * size);
            }
        }
    }

    private drawEyebrows(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        this.ctx.fillStyle = style.secondaryColor;

        let leftAngle = 0;
        let rightAngle = 0;
        let yOffset = 0;

        switch (this.currentEmotion) {
            case 'happy':
                yOffset = -2 * size;
                break;
            case 'sad':
                leftAngle = -10;
                rightAngle = 10;
                yOffset = 2 * size;
                break;
            case 'angry':
                leftAngle = 15;
                rightAngle = -15;
                break;
            case 'surprised':
                yOffset = -4 * size;
                break;
        }

        // Draw eyebrows with rotation
        this.ctx.save();
        
        // Left eyebrow
        this.ctx.translate(x - 10 * size, y + yOffset);
        this.ctx.rotate(leftAngle * Math.PI / 180);
        this.ctx.fillRect(-6 * size, 0, 12 * size, 2 * size);
        this.ctx.restore();

        this.ctx.save();
        // Right eyebrow
        this.ctx.translate(x + 10 * size, y + yOffset);
        this.ctx.rotate(rightAngle * Math.PI / 180);
        this.ctx.fillRect(-6 * size, 0, 12 * size, 2 * size);
        this.ctx.restore();
    }

    private drawMouth(x: number, y: number, _style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        this.ctx.fillStyle = '#d4526e';

        switch (this.currentMouth) {
            case 'close':
                // Closed mouth - single line
                this.ctx.fillRect(x - 8 * size, y, 16 * size, 2 * size);
                break;
            case 'A':
                // Wide open
                this.ctx.fillRect(x - 10 * size, y - 2 * size, 20 * size, 12 * size);
                // Teeth
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillRect(x - 8 * size, y - 1 * size, 16 * size, 2 * size);
                this.ctx.fillRect(x - 8 * size, y + 7 * size, 16 * size, 2 * size);
                break;
            case 'I':
                // Narrow horizontal
                this.ctx.fillRect(x - 12 * size, y, 24 * size, 4 * size);
                break;
            case 'U':
                // Small round
                this.ctx.fillRect(x - 6 * size, y - 1 * size, 12 * size, 8 * size);
                break;
            case 'E':
                // Wide horizontal
                this.ctx.fillRect(x - 14 * size, y, 28 * size, 6 * size);
                break;
            case 'O':
                // Round
                this.drawCircle(x, y + 3 * size, 8 * size, '#d4526e');
                break;
        }
    }

    private drawGlasses(x: number, y: number): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        this.ctx.strokeStyle = '#333333';
        this.ctx.lineWidth = size;

        // Glasses frames
        this.ctx.strokeRect(x - 18 * size, y - 2 * size, 14 * size, 14 * size);
        this.ctx.strokeRect(x + 4 * size, y - 2 * size, 14 * size, 14 * size);
        
        // Bridge
        this.ctx.beginPath();
        this.ctx.moveTo(x - 4 * size, y + 4 * size);
        this.ctx.lineTo(x + 4 * size, y + 4 * size);
        this.ctx.stroke();
    }

    private drawRobotParts(x: number, y: number, style: CharacterStyle): void {
        if (!this.ctx) return;

        const size = this.pixelSize;
        
        // Antenna
        this.ctx.fillStyle = style.accentColor;
        this.ctx.fillRect(x - 2 * size, y - 55 * size, 4 * size, 15 * size);
        this.drawCircle(x, y - 58 * size, 4 * size, style.accentColor);

        // Ear panels
        this.ctx.fillStyle = style.secondaryColor;
        this.ctx.fillRect(x - 35 * size, y - 10 * size, 8 * size, 12 * size);
        this.ctx.fillRect(x + 27 * size, y - 10 * size, 8 * size, 12 * size);
    }

    private drawCircle(x: number, y: number, radius: number, color: string): void {
        if (!this.ctx) return;

        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    private drawOval(x: number, y: number, radiusX: number, radiusY: number, color: string): void {
        if (!this.ctx) return;

        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    dispose(): void {
        this.canvas = null;
        this.ctx = null;
    }
}