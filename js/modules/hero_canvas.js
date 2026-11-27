/* ==========================================================================
   V-color — Hero Chromatic Silk & Prism Canvas
   Renders 60fps flowing chromatic silk waves + pointer-reactive prism aura
   with smooth seasonal palette interpolation (Spring, Summer, Autumn, Winter)
   ========================================================================== */

(function () {
    'use strict';

    const SEASON_PALETTES = {
        autumn: {
            label: 'Thu Trầm Ấm • Soft Autumn',
            bgTint: [251, 249, 245],
            waves: [
                [197, 160, 89],   // Champagne Gold
                [184, 91, 53],    // Burnt Terracotta
                [232, 159, 130],  // Warm Peach
                [212, 140, 70]    // Warm Amber
            ],
            aura: [233, 193, 118]
        },
        spring: {
            label: 'Xuân Rạng Rỡ • Spring Warm',
            bgTint: [252, 249, 244],
            waves: [
                [248, 177, 149],  // Coral Peach
                [246, 114, 128],  // Warm Apricot
                [248, 233, 161],  // Butter Yellow
                [168, 230, 207]   // Spring Mint
            ],
            aura: [248, 177, 149]
        },
        summer: {
            label: 'Hạ Thanh Nhã • Summer Cool',
            bgTint: [250, 248, 250],
            waves: [
                [221, 167, 165],  // Dusty Rose
                [179, 157, 219],  // Soft Lavender
                [144, 202, 249],  // Pastel Sky
                [207, 216, 220]   // Pewter Mist
            ],
            aura: [179, 157, 219]
        },
        winter: {
            label: 'Đông Quyền Lực • Winter Cool',
            bgTint: [248, 247, 250],
            waves: [
                [136, 14, 37],    // Ruby Red
                [13, 71, 161],    // Sapphire
                [197, 160, 89],   // Couture Gold
                [147, 51, 234]    // Royal Violet
            ],
            aura: [197, 160, 89]
        }
    };

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function lerpRgb(c1, c2, t) {
        return [
            lerp(c1[0], c2[0], t),
            lerp(c1[1], c2[1], t),
            lerp(c1[2], c2[2], t)
        ];
    }

    function rgba(c, alpha) {
        return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
    }

    function initHeroCanvas() {
        const canvas = document.getElementById('heroChromaticCanvas');
        const heroSection = document.getElementById('heroSection');
        if (!canvas || !heroSection) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let width = 0;
        let height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let rafId = null;
        let isVisible = true;
        let time = 0;

        // Pointer state with smooth inertia
        const pointer = { x: 0.5, y: 0.45, targetX: 0.5, targetY: 0.45, active: false };

        // Current & target palette for smooth transitions
        let targetKey = 'autumn';
        let currentPalette = JSON.parse(JSON.stringify(SEASON_PALETTES.autumn));

        function resize() {
            const rect = heroSection.getBoundingClientRect();
            width = Math.max(rect.width, 320);
            height = Math.max(rect.height, 420);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function updatePaletteInterpolation() {
            const target = SEASON_PALETTES[targetKey];
            const speed = 0.045;
            currentPalette.bgTint = lerpRgb(currentPalette.bgTint, target.bgTint, speed);
            currentPalette.aura = lerpRgb(currentPalette.aura, target.aura, speed);
            for (let i = 0; i < currentPalette.waves.length; i++) {
                currentPalette.waves[i] = lerpRgb(currentPalette.waves[i], target.waves[i], speed);
            }
        }

        function drawSilkWave(index, color, t) {
            const baseY = height * (0.28 + index * 0.16);
            const amp = Math.min(height * 0.11, 72) + index * 10;
            const freq = 0.0022 + index * 0.00045;
            const speed = (0.45 + index * 0.12) * (index % 2 === 0 ? 1 : -1);
            const phase = t * speed + index * 1.4;

            // Pointer subtle vertical warp
            const pointerPull = (pointer.y - 0.5) * 42 * (1 - index * 0.15);

            ctx.beginPath();
            ctx.moveTo(0, height);

            const step = Math.max(24, Math.floor(width / 36));
            for (let x = 0; x <= width + step; x += step) {
                const normX = x / width;
                const distToPointer = Math.abs(normX - pointer.x);
                const localLift = Math.exp(-distToPointer * distToPointer * 8) * pointerPull;

                const y =
                    baseY +
                    Math.sin(x * freq + phase) * amp +
                    Math.cos(x * freq * 0.55 - phase * 0.7) * (amp * 0.45) +
                    localLift;

                ctx.lineTo(x, y);
            }

            ctx.lineTo(width, height);
            ctx.closePath();

            const grad = ctx.createLinearGradient(0, baseY - amp, width, height);
            grad.addColorStop(0, rgba(color, 0.16));
            grad.addColorStop(0.5, rgba(color, 0.09));
            grad.addColorStop(1, rgba(color, 0.01));
            ctx.fillStyle = grad;
            ctx.fill();

            // Delicate luminous silk edge highlight
            ctx.beginPath();
            for (let x = 0; x <= width + step; x += step) {
                const normX = x / width;
                const distToPointer = Math.abs(normX - pointer.x);
                const localLift = Math.exp(-distToPointer * distToPointer * 8) * pointerPull;
                const y =
                    baseY +
                    Math.sin(x * freq + phase) * amp +
                    Math.cos(x * freq * 0.55 - phase * 0.7) * (amp * 0.45) +
                    localLift;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = rgba(color, 0.28);
            ctx.lineWidth = 1.25;
            ctx.stroke();
        }

        function drawPrismAura(t) {
            if (!pointer.active) {
                pointer.targetX = 0.5 + Math.sin(t * 0.35) * 0.22;
                pointer.targetY = 0.44 + Math.cos(t * 0.27) * 0.14;
            }
            pointer.x = lerp(pointer.x, pointer.targetX, 0.05);
            pointer.y = lerp(pointer.y, pointer.targetY, 0.05);

            const cx = pointer.x * width;
            const cy = pointer.y * height;
            const radius = Math.max(width, height) * 0.42;

            const auraGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
            auraGrad.addColorStop(0, rgba(currentPalette.aura, 0.26));
            auraGrad.addColorStop(0.45, rgba(currentPalette.waves[1], 0.11));
            auraGrad.addColorStop(1, rgba(currentPalette.waves[0], 0));

            ctx.fillStyle = auraGrad;
            ctx.fillRect(0, 0, width, height);
        }

        function renderFrame() {
            ctx.clearRect(0, 0, width, height);
            updatePaletteInterpolation();

            // Soft ambient aura
            drawPrismAura(time);

            // 4 layered silk folds
            for (let i = 0; i < currentPalette.waves.length; i++) {
                drawSilkWave(i, currentPalette.waves[i], time);
            }
        }

        function animate() {
            if (!isVisible) {
                rafId = null;
                return;
            }
            time += 0.014;
            renderFrame();
            if (!reducedMotion) {
                rafId = window.requestAnimationFrame(animate);
            }
        }

        // Pointer listeners
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            pointer.targetX = (e.clientX - rect.left) / rect.width;
            pointer.targetY = (e.clientY - rect.top) / rect.height;
            pointer.active = true;
        });

        heroSection.addEventListener('mouseleave', () => {
            pointer.active = false;
        });

        // Pause when off-screen for battery & FPS efficiency
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
                if (isVisible && !rafId && !reducedMotion) {
                    animate();
                }
            }, { threshold: 0.05 });
            observer.observe(heroSection);
        }

        window.addEventListener('resize', () => {
            resize();
            if (reducedMotion) renderFrame();
        });

        resize();
        renderFrame();
        if (!reducedMotion) {
            animate();
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (!window.__heroThreeActive) {
            initHeroCanvas();
        }
    });
    window.initHeroCanvas = initHeroCanvas;
})();
