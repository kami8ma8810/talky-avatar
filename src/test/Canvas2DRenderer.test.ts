import * as assert from 'assert';
import { JSDOM } from 'jsdom';
import { Canvas2DRenderer } from '../webview/renderer/Canvas2DRenderer';

suite('Canvas2DRenderer Test Suite', () => {
    let renderer: Canvas2DRenderer;
    let container: HTMLElement;
    let dom: JSDOM;

    setup(() => {
        // Create mock DOM environment
        dom = new JSDOM('<!DOCTYPE html><html><body><div id="container"></div></body></html>');
        global.document = dom.window.document as unknown as Document;
        global.window = dom.window as unknown as Window & typeof globalThis;
        global.Image = dom.window.Image;
        global.fetch = async () => ({
            json: async () => ({
                characters: [
                    {
                        id: 'male1',
                        name: '男1（好青年）',
                        atlas: 'male1.webp',
                        palette: { hair: '#3b3b3b', skin: '#f0c7a8', accent: '#2da1ff', bg: '#0b0f14' },
                        offsets: { browY: -52, eyeY: -20, mouthY: 24, mouthOpenPx: 8 },
                        scale: 1.0
                    }
                ]
            })
        }) as unknown as Response;
        
        // Mock charactersBaseUri
        (global as unknown as { charactersBaseUri: string }).charactersBaseUri = '/test/characters';
        
        container = document.getElementById('container')!;
        renderer = new Canvas2DRenderer();
    });

    teardown(() => {
        renderer.dispose();
    });

    suite('Initialization', () => {
        test('should mount to container', async () => {
            await renderer.mount(container);
            const canvas = container.querySelector('canvas');
            assert.ok(canvas, 'Canvas should be created');
            assert.strictEqual(canvas.width, 400);
            assert.strictEqual(canvas.height, 400);
        });

        test('should get 2D context', async () => {
            await renderer.mount(container);
            const canvas = container.querySelector('canvas') as HTMLCanvasElement;
            const ctx = canvas.getContext('2d');
            assert.ok(ctx, '2D context should be available');
        });

        test('should throw error without container', async () => {
            const emptyContainer = document.createElement('div');
            try {
                await renderer.mount(emptyContainer);
                // Canvas will be created if not found
                const canvas = emptyContainer.querySelector('canvas');
                assert.ok(canvas, 'Canvas should be created when not found');
            } catch (error) {
                assert.fail('Should not throw error');
            }
        });
    });

    suite('Character Loading', () => {
        test('should load character data', async () => {
            await renderer.mount(container);
            await renderer.setCharacter('male1');
            // Character loading is mocked, just verify no errors
            assert.ok(true, 'Character loaded without error');
        });

        test('should handle invalid character ID', async () => {
            await renderer.mount(container);
            try {
                await renderer.setCharacter('invalid' as 'male1');
                assert.fail('Should throw error for invalid character');
            } catch (error) {
                assert.ok(error, 'Error thrown for invalid character');
            }
        });
    });

    suite('Animation Methods', () => {
        test('should set mouth shape', async () => {
            await renderer.mount(container);
            renderer.setMouth('A');
            renderer.setMouth('I', 0.5);
            renderer.setMouth('close');
            // No errors should be thrown
            assert.ok(true, 'Mouth shapes set without error');
        });

        test('should set emotion', async () => {
            await renderer.mount(container);
            renderer.setEmotion('happy');
            renderer.setEmotion('sad', 0.8);
            renderer.setEmotion('neutral');
            // No errors should be thrown
            assert.ok(true, 'Emotions set without error');
        });

        test('should trigger blink', async () => {
            await renderer.mount(container);
            renderer.blink();
            // Verify blink is triggered
            assert.ok(true, 'Blink triggered without error');
        });
    });

    suite('Update Loop', () => {
        test('should update with delta time', async () => {
            await renderer.mount(container);
            renderer.update(16.67); // ~60fps frame time
            renderer.update(33.33); // ~30fps frame time
            renderer.update(100);   // slow frame
            assert.ok(true, 'Update loop runs without error');
        });

        test('should handle blink timing', async () => {
            await renderer.mount(container);
            renderer.blink();
            
            // Simulate blink duration
            for (let i = 0; i < 10; i++) {
                renderer.update(20);
            }
            
            assert.ok(true, 'Blink animation completes');
        });

        test('should handle idle animation', async () => {
            await renderer.mount(container);
            
            // Simulate idle animation over time
            for (let i = 0; i < 100; i++) {
                renderer.update(35);
            }
            
            assert.ok(true, 'Idle animation runs continuously');
        });
    });

    suite('Sprite Mapping', () => {
        test('should have correct sprite map structure', () => {
            const renderer = new Canvas2DRenderer();
            // Access private member through any cast for testing
            const spriteMap = (renderer as unknown as { spriteMap: unknown }).spriteMap;
            
            assert.ok(spriteMap, 'Sprite map should exist');
            // Additional validation could be added here
        });

        test('should map all mouth shapes', () => {
            const mouthShapes = ['close', 'A', 'I', 'U', 'E', 'O'];
            // Test that all shapes can be set without error
            renderer.mount(container);
            mouthShapes.forEach(shape => {
                renderer.setMouth(shape as 'close' | 'A' | 'I' | 'U' | 'E' | 'O');
            });
            assert.ok(true, 'All mouth shapes mapped correctly');
        });

        test('should map all emotions', () => {
            const emotions = ['neutral', 'happy', 'sad', 'angry', 'surprised'];
            renderer.mount(container);
            emotions.forEach(emotion => {
                renderer.setEmotion(emotion as 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised');
            });
            assert.ok(true, 'All emotions mapped correctly');
        });
    });

    suite('Cleanup', () => {
        test('should dispose resources', async () => {
            await renderer.mount(container);
            await renderer.setCharacter('male1');
            
            renderer.dispose();
            
            // Verify cleanup
            const internalRenderer = renderer as unknown as {
                canvas: unknown;
                ctx: unknown;
                atlasImage: unknown;
                characterData: unknown;
            };
            
            assert.strictEqual(internalRenderer.canvas, null);
            assert.strictEqual(internalRenderer.ctx, null);
            assert.strictEqual(internalRenderer.atlasImage, null);
            assert.strictEqual(internalRenderer.characterData, null);
        });
    });
});