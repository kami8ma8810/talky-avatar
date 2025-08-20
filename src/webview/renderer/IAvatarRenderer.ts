export type Emotion = 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised';
export type MouthShape = 'close' | 'A' | 'I' | 'U' | 'E' | 'O';
export type CharacterId = 'male1' | 'male2' | 'female1' | 'female2' | 'robot';

export interface IAvatarRenderer {
    mount(root: HTMLElement): Promise<void>;
    setCharacter(id: CharacterId): Promise<void>;
    setMouth(shape: MouthShape, strength?: number): void;
    setEmotion(emotion: Emotion, intensity?: number): void;
    blink(): void;
    update(dtMs: number): void;
    dispose(): void;
}

export interface CharacterData {
    id: CharacterId;
    name: string;
    atlas: string;
    palette: {
        [key: string]: string;
    };
    offsets: {
        browY: number;
        eyeY: number;
        mouthY: number;
        mouthOpenPx: number;
    };
    scale: number;
}

export interface SpriteMap {
    mouth: {
        [key in MouthShape]: { x: number; y: number; w: number; h: number };
    };
    eye: {
        open: { x: number; y: number; w: number; h: number };
        close: { x: number; y: number; w: number; h: number };
    };
    brow: {
        [key in Emotion]: { x: number; y: number; w: number; h: number };
    };
}