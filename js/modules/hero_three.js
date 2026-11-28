/* ==========================================================================
   V-color — Interactive Hero Three.js 3D Floating Couture Cosmetics
   Features:
   1. 4 Procedural 3D Luxury Cosmetics:
      - Slanted Couture Lipstick (Lacquer Black, Champagne Gold, Velvet Tip)
      - Open 9-Pan Eyeshadow Palette (3x3 Seasonal Shades + Mirror Lid)
      - Open Round Blush/Cushion Compact (Gold Rim + Shimmer Pan + Mirror)
      - Tapered Powder Brush (Lacquer Handle, Gold Ferrule, Fluffy Lathe Bristles)
   2. GLSL 3D Satin Silk Mesh with multi-ripple click/drag wave physics
   3. Chromatic Pigment Dust (THREE.Points) attracted & burst by pointer
   4. Raycasted 3D Interaction: hover glow, drag-to-spin 360°, click-to-bounce
      & cycle seasonal palettes across all 4 cosmetics + silk + dust
   5. Automatic 2D Canvas fallback (hero_canvas.js)
   ========================================================================== */

(function () {
    'use strict';

    const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

    const THREE_SEASON_PALETTES = {
        autumn: {
            label: 'Thu Trầm Ấm • Soft Autumn',
            colorA: 0xb89042,
            colorB: 0xa64424,
            colorC: 0xd9805e,
            lightColor: 0xffe4c4,
            lipColor: 0x8a2218,
            blushColor: 0xc45a40,
            palette9: [
                0xd9bfa8, 0xc99c72, 0xb87644,
                0xa85232, 0x8f341b, 0x752614,
                0x6e3b2e, 0x4f412a, 0x331c14
            ]
        },
        spring: {
            label: 'Xuân Rạng Rỡ • Spring Warm',
            colorA: 0xf8b195,
            colorB: 0xf67280,
            colorC: 0xf8e9a1,
            lightColor: 0xfff0d4,
            lipColor: 0xe85d56,
            blushColor: 0xf8a18c,
            palette9: [
                0xfff5e4, 0xfde2b8, 0xf8b195,
                0xf69489, 0xf67280, 0xe8846b,
                0xd99b52, 0xa8d5ba, 0x8d5b4c
            ]
        },
        summer: {
            label: 'Hạ Thanh Nhã • Summer Cool',
            colorA: 0xdda7a5,
            colorB: 0xb39ddb,
            colorC: 0x90caf9,
            lightColor: 0xedf6ff,
            lipColor: 0xc26d7a,
            blushColor: 0xdda7b0,
            palette9: [
                0xf8eef2, 0xe8d5de, 0xdda7a5,
                0xc9a0b8, 0xb39ddb, 0x9fa8da,
                0x90caf9, 0x8e737b, 0x5d4b5c
            ]
        },
        winter: {
            label: 'Đông Quyền Lực • Winter Cool',
            colorA: 0x880e25,
            colorB: 0x0d47a1,
            colorC: 0xc5a059,
            lightColor: 0xf0f2ff,
            lipColor: 0x880e25,
            blushColor: 0xc96a7e,
            palette9: [
                0xf5f5f7, 0xd8dce6, 0xc5a059,
                0xc2185b, 0x880e25, 0x6a1b9a,
                0x3949ab, 0x0d47a1, 0x161925
            ]
        }
    };

    const SILK_VERTEX_SHADER = `
        uniform float uTime;
        uniform vec2 uPointer;
        uniform vec4 uRipples[4];
        varying vec2 vUv;
        varying float vElevation;
        varying float vSlope;

        void main() {
            vUv = uv;
            vec3 pos = position;

            float dist = distance(uv, uPointer);
            float pointerWave = exp(-dist * dist * 7.5) * 0.42;

            float wave1 = sin(pos.x * 0.55 + uTime * 0.65) * cos(pos.y * 0.45 + uTime * 0.4) * 0.48;
            float wave2 = sin(pos.x * 1.15 - uTime * 0.45 + pos.y * 0.7) * 0.2;
            float wave3 = cos(pos.y * 1.4 + uTime * 0.5) * 0.12;

            float rippleSum = 0.0;
            for (int i = 0; i < 4; i++) {
                float startTime = uRipples[i].z;
                float strength = uRipples[i].w;
                if (strength > 0.0) {
                    float age = uTime - startTime;
                    if (age >= 0.0 && age < 3.5) {
                        float rDist = distance(uv, uRipples[i].xy);
                        float ring = sin(rDist * 26.0 - age * 7.5);
                        float decay = exp(-rDist * 5.0) * exp(-age * 1.35);
                        rippleSum += ring * decay * strength;
                    }
                }
            }

            float elevation = wave1 + wave2 + wave3 + pointerWave + rippleSum;
            pos.z += elevation;

            float dx = cos(pos.x * 0.55 + uTime * 0.65) * 0.28 + cos(pos.x * 1.15 - uTime * 0.45 + pos.y * 0.7) * 0.24;
            vElevation = elevation;
            vSlope = dx;

            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
    `;

    const SILK_FRAGMENT_SHADER = `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        uniform float uTime;
        varying vec2 vUv;
        varying float vElevation;
        varying float vSlope;

        void main() {
            float mix1 = smoothstep(-0.6, 0.75, vElevation) * 0.75 + vUv.x * 0.25;
            float mix2 = sin(vUv.y * 3.14159 + uTime * 0.25) * 0.5 + 0.5;

            vec3 baseColor = mix(uColorA, uColorB, clamp(mix1, 0.0, 1.0));
            baseColor = mix(baseColor, uColorC, clamp(mix2 * 0.55, 0.0, 1.0));

            float sheen = pow(clamp(1.0 - abs(vSlope) * 1.35, 0.0, 1.0), 3.0) * 0.22;
            vec3 finalColor = baseColor + vec3(1.0, 0.98, 0.94) * sheen;

            float edgeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
            float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
            float alpha = edgeX * edgeY * 0.22;

            gl_FragColor = vec4(finalColor, alpha);
        }
    `;

    const DUST_VERTEX_SHADER = `
        attribute float aScale;
        attribute float aMix;
        varying float vMix;
        uniform float uPixelRatio;

        void main() {
            vMix = aMix;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aScale * uPixelRatio * (18.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
        }
    `;

    const DUST_FRAGMENT_SHADER = `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        varying float vMix;

        void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float glow = pow(1.0 - d * 2.0, 2.0);
            vec3 col = vMix < 0.5
                ? mix(uColorA, uColorB, vMix * 2.0)
                : mix(uColorB, uColorC, (vMix - 0.5) * 2.0);
            gl_FragColor = vec4(col, glow * 0.68);
        }
    `;

    /* ======================================================================
       PROCEDURAL 3D COSMETIC BUILDERS
       ====================================================================== */
    function createLipstick(mats, initialColor) {
        const group = new THREE.Group();

        // Lower lacquer black barrel
        const baseMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.78, 32),
            mats.lacquerBlack
        );
        baseMesh.position.y = -0.35;
        group.add(baseMesh);

        // Champagne gold collar
        const collarMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.226, 0.226, 0.2, 32),
            mats.champagneGold
        );
        collarMesh.position.y = 0.14;
        group.add(collarMesh);

        // Inner gold sleeve
        const innerTube = new THREE.Mesh(
            new THREE.CylinderGeometry(0.17, 0.17, 0.34, 32),
            mats.champagneGold
        );
        innerTube.position.y = 0.36;
        group.add(innerTube);

        // Slanted velvet lipstick bullet
        const bulletGeo = new THREE.CylinderGeometry(0.148, 0.148, 0.52, 32);
        const pos = bulletGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const y = pos.getY(i);
            const z = pos.getZ(i);
            if (y > 0) {
                pos.setY(i, y + z * 0.82);
            }
        }
        bulletGeo.computeVertexNormals();

        const bulletMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(initialColor),
            roughness: 0.32,
            metalness: 0.04,
            clearcoat: 0.38,
            clearcoatRoughness: 0.28
        });

        const bulletMesh = new THREE.Mesh(bulletGeo, bulletMat);
        bulletMesh.position.y = 0.68;
        group.add(bulletMesh);

        group.rotation.set(0.32, -0.45, -0.28);
        return { group, bulletMat };
    }

    function createEyeshadowPalette(mats, initialPalette) {
        const group = new THREE.Group();

        // Main black case
        const baseCase = new THREE.Mesh(
            new THREE.BoxGeometry(1.38, 0.1, 1.38),
            mats.lacquerBlack
        );
        group.add(baseCase);

        // Gold inner trim plate
        const goldPlate = new THREE.Mesh(
            new THREE.BoxGeometry(1.26, 0.02, 1.26),
            mats.champagneGold
        );
        goldPlate.position.y = 0.05;
        group.add(goldPlate);

        // 3x3 Eyeshadow Pans
        const panGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.028, 28);
        const panMats = [];
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const idx = row * 3 + col;
                const isShimmer = idx % 2 === 1;
                const pMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(initialPalette[idx]),
                    roughness: isShimmer ? 0.24 : 0.62,
                    metalness: isShimmer ? 0.32 : 0.05
                });
                panMats.push(pMat);

                const pan = new THREE.Mesh(panGeo, pMat);
                pan.position.set((col - 1) * 0.39, 0.065, (row - 1) * 0.39);
                group.add(pan);
            }
        }

        // Open Lid with Mirror (hinged at back z = -0.69)
        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.05, -0.69);

        const lidShell = new THREE.Mesh(
            new THREE.BoxGeometry(1.38, 0.06, 1.38),
            mats.lacquerBlack
        );
        lidShell.position.set(0, 0, 0.69);
        lidPivot.add(lidShell);

        const mirror = new THREE.Mesh(
            new THREE.PlaneGeometry(1.18, 1.18),
            mats.mirror
        );
        mirror.rotation.x = Math.PI / 2;
        mirror.position.set(0, -0.032, 0.69);
        lidPivot.add(mirror);

        lidPivot.rotation.x = -1.78;
        group.add(lidPivot);

        group.rotation.set(0.62, 0.42, 0.14);
        return { group, panMats };
    }

    function createRoundCompact(mats, initialBlushColor) {
        const group = new THREE.Group();

        // Lower round case
        const baseMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.62, 0.58, 0.14, 40),
            mats.lacquerBlack
        );
        group.add(baseMesh);

        // Gold rim ring
        const rimMesh = new THREE.Mesh(
            new THREE.TorusGeometry(0.61, 0.02, 12, 48),
            mats.champagneGold
        );
        rimMesh.rotation.x = Math.PI / 2;
        rimMesh.position.y = 0.07;
        group.add(rimMesh);

        // Shimmering blush / cushion pan
        const blushMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(initialBlushColor),
            roughness: 0.34,
            metalness: 0.18
        });
        const blushPan = new THREE.Mesh(
            new THREE.CylinderGeometry(0.51, 0.51, 0.035, 36),
            blushMat
        );
        blushPan.position.y = 0.072;
        group.add(blushPan);

        // Open round lid hinged at z = -0.62
        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.07, -0.62);

        const lidMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.62, 0.62, 0.06, 40),
            mats.lacquerBlack
        );
        lidMesh.position.set(0, 0, 0.62);
        lidPivot.add(lidMesh);

        const roundMirror = new THREE.Mesh(
            new THREE.CircleGeometry(0.52, 36),
            mats.mirror
        );
        roundMirror.rotation.x = Math.PI / 2;
        roundMirror.position.set(0, -0.032, 0.62);
        lidPivot.add(roundMirror);

        lidPivot.rotation.x = -1.68;
        group.add(lidPivot);

        group.rotation.set(0.58, -0.38, -0.18);
        return { group, blushMat };
    }

    function createMakeupBrush(mats) {
        const group = new THREE.Group();

        // Tapered lacquer handle
        const handleMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.075, 0.038, 1.05, 24),
            mats.lacquerBlack
        );
        handleMesh.position.y = -0.45;
        group.add(handleMesh);

        // Gold ferrule
        const ferruleMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.115, 0.078, 0.3, 24),
            mats.champagneGold
        );
        ferruleMesh.position.y = 0.22;
        group.add(ferruleMesh);

        // Fluffy Lathe bristle head
        const points = [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.112, 0.0),
            new THREE.Vector2(0.22, 0.22),
            new THREE.Vector2(0.24, 0.38),
            new THREE.Vector2(0.16, 0.5),
            new THREE.Vector2(0.0, 0.54)
        ];
        const bristleGeo = new THREE.LatheGeometry(points, 28);
        const bristleMat = new THREE.MeshStandardMaterial({
            color: 0x4d3124,
            roughness: 0.78,
            metalness: 0.04
        });
        const bristleMesh = new THREE.Mesh(bristleGeo, bristleMat);
        bristleMesh.position.y = 0.37;
        group.add(bristleMesh);

        group.rotation.set(0.28, 0.25, -0.52);
        return { group, bristleMat };
    }

    function fallbackTo2D() {
        if (typeof window.initHeroCanvas === 'function') {
            window.initHeroCanvas();
        }
    }

    function initHeroThree() {
        const canvas = document.getElementById('heroChromaticCanvas');
        const heroSection = document.getElementById('heroSection');
        if (!canvas || !heroSection) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion || typeof window.THREE === 'undefined') {
            fallbackTo2D();
            return;
        }

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas: canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance'
            });
        } catch (err) {
            fallbackTo2D();
            return;
        }

        window.__heroThreeActive = true;

        const scene = new THREE.Scene();
        const rect = heroSection.getBoundingClientRect();
        let width = Math.max(rect.width, 320);
        let height = Math.max(rect.height, 420);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 0, 6.4);

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
            renderer.outputEncoding = THREE.sRGBEncoding;
        }
        if ('toneMapping' in renderer && THREE.ACESFilmicToneMapping) {
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.02;
        }

        // Studio Lighting (Balanced Contrast for Rich Dark Lacquer & Gold)
        const ambientLight = new THREE.AmbientLight(0xfff5e8, 0.42);
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0xfff6ea, 0x382418, 0.55);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(THREE_SEASON_PALETTES.autumn.lightColor, 1.45);
        keyLight.position.set(4, 6, 6);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xfbeee0, 0.5);
        fillLight.position.set(-5, 2, 4);
        scene.add(fillLight);

        const rimLight = new THREE.PointLight(THREE_SEASON_PALETTES.autumn.colorB, 1.35, 18);
        rimLight.position.set(0, -3, 3);
        scene.add(rimLight);

        // 1. 3D Satin Silk Mesh (Background Layer)
        const ripples = [
            new THREE.Vector4(0.5, 0.5, -10, 0),
            new THREE.Vector4(0.5, 0.5, -10, 0),
            new THREE.Vector4(0.5, 0.5, -10, 0),
            new THREE.Vector4(0.5, 0.5, -10, 0)
        ];
        let rippleIndex = 0;

        const silkUniforms = {
            uTime: { value: 0 },
            uPointer: { value: new THREE.Vector2(0.5, 0.5) },
            uRipples: { value: ripples },
            uColorA: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorA) },
            uColorB: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorB) },
            uColorC: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorC) }
        };

        const silkGeo = new THREE.PlaneGeometry(16, 10, 96, 64);
        const silkMat = new THREE.ShaderMaterial({
            vertexShader: SILK_VERTEX_SHADER,
            fragmentShader: SILK_FRAGMENT_SHADER,
            uniforms: silkUniforms,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const silkMesh = new THREE.Mesh(silkGeo, silkMat);
        silkMesh.rotation.x = -0.32;
        silkMesh.position.set(0, -0.3, -1.6);
        scene.add(silkMesh);

        // 2. Interactive Chromatic Pigment Dust (reduced count on mobile for smooth 60fps)
        const PARTICLE_COUNT = width < 768 ? 65 : 160;
        const dustPositions = new Float32Array(PARTICLE_COUNT * 3);
        const dustVelocities = new Float32Array(PARTICLE_COUNT * 3);
        const dustOrigins = new Float32Array(PARTICLE_COUNT * 3);
        const dustScales = new Float32Array(PARTICLE_COUNT);
        const dustMix = new Float32Array(PARTICLE_COUNT);

        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const x = (Math.random() - 0.5) * 11.5;
            const y = (Math.random() - 0.5) * 6.5;
            const z = (Math.random() - 0.5) * 2.2 - 0.5;
            dustPositions[i * 3] = x;
            dustPositions[i * 3 + 1] = y;
            dustPositions[i * 3 + 2] = z;
            dustOrigins[i * 3] = x;
            dustOrigins[i * 3 + 1] = y;
            dustOrigins[i * 3 + 2] = z;
            dustScales[i] = 0.85 + Math.random() * 2.0;
            dustMix[i] = Math.random();
        }

        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        dustGeo.setAttribute('aScale', new THREE.BufferAttribute(dustScales, 1));
        dustGeo.setAttribute('aMix', new THREE.BufferAttribute(dustMix, 1));

        const dustUniforms = {
            uPixelRatio: { value: dpr },
            uColorA: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorA) },
            uColorB: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorB) },
            uColorC: { value: new THREE.Color(THREE_SEASON_PALETTES.autumn.colorC) }
        };

        const dustMat = new THREE.ShaderMaterial({
            vertexShader: DUST_VERTEX_SHADER,
            fragmentShader: DUST_FRAGMENT_SHADER,
            uniforms: dustUniforms,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending
        });

        const dustPoints = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPoints);

        // 3. Shared Luxury Materials & 4 Floating 3D Cosmetics
        const sharedMats = {
            lacquerBlack: new THREE.MeshPhysicalMaterial({
                color: 0x0c0a09,
                metalness: 0.22,
                roughness: 0.14,
                clearcoat: 1.0,
                clearcoatRoughness: 0.08
            }),
            champagneGold: new THREE.MeshStandardMaterial({
                color: 0xc99c42,
                metalness: 0.88,
                roughness: 0.22
            }),
            mirror: new THREE.MeshStandardMaterial({
                color: 0xd9d3c9,
                metalness: 0.92,
                roughness: 0.08
            })
        };

        const initPal = THREE_SEASON_PALETTES.autumn;
        const lipstickObj = createLipstick(sharedMats, initPal.lipColor);
        const paletteObj = createEyeshadowPalette(sharedMats, initPal.palette9);
        const compactObj = createRoundCompact(sharedMats, initPal.blushColor);
        const brushObj = createMakeupBrush(sharedMats);

        const cosmeticItems = [
            {
                group: paletteObj.group,
                baseX: -3.55,
                baseY: 1.05,
                baseZ: -0.35,
                baseScale: 0.92,
                velX: 0.0012,
                velY: 0.0022,
                idleX: 0.0012,
                idleY: 0.0022,
                phase: 0.0,
                bounce: 0
            },
            {
                group: brushObj.group,
                baseX: -3.25,
                baseY: -1.15,
                baseZ: -0.15,
                baseScale: 0.95,
                velX: -0.001,
                velY: 0.0028,
                idleX: -0.001,
                idleY: 0.0028,
                phase: 1.6,
                bounce: 0
            },
            {
                group: lipstickObj.group,
                baseX: 3.5,
                baseY: 1.0,
                baseZ: -0.2,
                baseScale: 0.98,
                velX: 0.0014,
                velY: 0.0032,
                idleX: 0.0014,
                idleY: 0.0032,
                phase: 2.8,
                bounce: 0
            },
            {
                group: compactObj.group,
                baseX: 3.35,
                baseY: -1.15,
                baseZ: -0.35,
                baseScale: 0.94,
                velX: -0.0012,
                velY: -0.0025,
                idleX: -0.0012,
                idleY: -0.0025,
                phase: 4.1,
                bounce: 0
            }
        ];

        const cosmeticGroups = cosmeticItems.map(item => item.group);
        cosmeticItems.forEach(item => {
            item.group.position.set(item.baseX, item.baseY, item.baseZ);
            scene.add(item.group);
        });

        function applyResponsivePositions() {
            const isMobile = width < 640;
            const isNarrow = width < 920;
            const scaleFactor = isMobile ? 0.54 : (isNarrow ? 0.68 : 1.0);
            const xSpread = isMobile ? 0.48 : (isNarrow ? 0.58 : 1.0);
            cosmeticItems.forEach(item => {
                item.responsiveScale = item.baseScale * scaleFactor;
                item.group.position.x = item.baseX * xSpread;
            });
        }
        applyResponsivePositions();

        // Target colors for smooth season transitions
        let currentSeasonKey = 'autumn';
        const targetColors = {
            colorA: new THREE.Color(initPal.colorA),
            colorB: new THREE.Color(initPal.colorB),
            colorC: new THREE.Color(initPal.colorC),
            light: new THREE.Color(initPal.lightColor),
            lip: new THREE.Color(initPal.lipColor),
            blush: new THREE.Color(initPal.blushColor),
            palette9: initPal.palette9.map(hex => new THREE.Color(hex))
        };

        // Raycaster & Interaction State
        const raycaster = new THREE.Raycaster();
        const ndcPointer = new THREE.Vector2(0, 0);
        const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
        const worldCursor = new THREE.Vector3(0, 0, 0);
        const worldPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

        let hoveredItem = null;
        let draggedItem = null;
        let dragMoved = false;
        let lastClientX = 0;
        let lastClientY = 0;
        let lastTrailTime = 0;
        let isPointerDownOnBg = false;
        let isVisible = true;
        let rafId = null;
        let clockTime = 0;

        function findCosmeticItem(object) {
            let curr = object;
            while (curr) {
                const found = cosmeticItems.find(item => item.group === curr);
                if (found) return found;
                curr = curr.parent;
            }
            return null;
        }

        function setSeason(key) {
            const pal = THREE_SEASON_PALETTES[key];
            if (!pal) return;
            currentSeasonKey = key;

            targetColors.colorA.setHex(pal.colorA);
            targetColors.colorB.setHex(pal.colorB);
            targetColors.colorC.setHex(pal.colorC);
            targetColors.light.setHex(pal.lightColor);
            targetColors.lip.setHex(pal.lipColor);
            targetColors.blush.setHex(pal.blushColor);
            pal.palette9.forEach((hex, idx) => {
                targetColors.palette9[idx].setHex(hex);
            });

            const seasonBtns = document.querySelectorAll('[data-hero-season]');
            const seasonLabel = document.getElementById('heroAmbientLabel');
            seasonBtns.forEach(b => {
                const isMatch = b.getAttribute('data-hero-season') === key;
                b.classList.toggle('bg-surface-container-lowest', isMatch);
                b.classList.toggle('text-on-surface', isMatch);
                b.classList.toggle('shadow-sm', isMatch);
                b.classList.toggle('ring-1', isMatch);
                b.classList.toggle('ring-primary/30', isMatch);
                b.classList.toggle('text-on-surface-variant', !isMatch);
            });
            if (seasonLabel) {
                seasonLabel.textContent = pal.label;
            }
        }

        function triggerSilkRipple(strength) {
            raycaster.setFromCamera(ndcPointer, camera);
            const hits = raycaster.intersectObject(silkMesh);
            if (hits.length > 0 && hits[0].uv) {
                ripples[rippleIndex].set(hits[0].uv.x, hits[0].uv.y, clockTime, strength);
                rippleIndex = (rippleIndex + 1) % ripples.length;
            }
        }

        function burstDustAtCursor(force) {
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const px = dustPositions[i * 3];
                const py = dustPositions[i * 3 + 1];
                const dx = px - worldCursor.x;
                const dy = py - worldCursor.y;
                const distSq = dx * dx + dy * dy + 0.12;
                if (distSq < 6.5) {
                    const f = force / distSq;
                    dustVelocities[i * 3] += dx * f;
                    dustVelocities[i * 3 + 1] += dy * f;
                }
            }
        }

        function updateRaycaster(clientX, clientY) {
            const r = heroSection.getBoundingClientRect();
            const nx = ((clientX - r.left) / r.width) * 2 - 1;
            const ny = -((clientY - r.top) / r.height) * 2 + 1;
            ndcPointer.set(nx, ny);

            raycaster.setFromCamera(ndcPointer, camera);
            raycaster.ray.intersectPlane(worldPlane, worldCursor);

            const silkHits = raycaster.intersectObject(silkMesh);
            if (silkHits.length > 0 && silkHits[0].uv) {
                pointer.targetX = silkHits[0].uv.x;
                pointer.targetY = silkHits[0].uv.y;
            } else {
                pointer.targetX = (clientX - r.left) / r.width;
                pointer.targetY = 1.0 - (clientY - r.top) / r.height;
            }

            const hits = raycaster.intersectObjects(cosmeticGroups, true);
            hoveredItem = hits.length > 0 ? findCosmeticItem(hits[0].object) : null;
        }

        heroSection.addEventListener('pointerdown', (e) => {
            if (e.target.closest('a, button, input, [role="button"]')) return;
            e.preventDefault();
            if (window.getSelection) {
                window.getSelection().removeAllRanges();
            }
            updateRaycaster(e.clientX, e.clientY);
            lastClientX = e.clientX;
            lastClientY = e.clientY;
            dragMoved = false;

            if (hoveredItem) {
                draggedItem = hoveredItem;
                heroSection.style.cursor = 'grabbing';
            } else {
                isPointerDownOnBg = true;
                triggerSilkRipple(0.55);
                burstDustAtCursor(0.08);
            }
        });

        heroSection.addEventListener('pointermove', (e) => {
            updateRaycaster(e.clientX, e.clientY);

            if (draggedItem) {
                const dx = e.clientX - lastClientX;
                const dy = e.clientY - lastClientY;
                if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;

                draggedItem.velY = dx * 0.008;
                draggedItem.velX = dy * 0.008;
                draggedItem.group.rotation.y += dx * 0.012;
                draggedItem.group.rotation.x += dy * 0.012;
                lastClientX = e.clientX;
                lastClientY = e.clientY;
                heroSection.style.cursor = 'grabbing';
                return;
            }

            if (isPointerDownOnBg && clockTime - lastTrailTime > 0.11) {
                triggerSilkRipple(0.32);
                burstDustAtCursor(0.035);
                lastTrailTime = clockTime;
            }

            if (!e.target.closest('a, button, input, [role="button"]')) {
                heroSection.style.cursor = hoveredItem ? 'grab' : 'default';
            } else {
                heroSection.style.cursor = '';
            }
        });

        window.addEventListener('pointerup', () => {
            if (draggedItem) {
                if (!dragMoved) {
                    draggedItem.bounce = 1.0;
                    burstDustAtCursor(0.11);
                }
                draggedItem = null;
                heroSection.style.cursor = hoveredItem ? 'grab' : 'default';
            }
            isPointerDownOnBg = false;
        });

        heroSection.addEventListener('mouseleave', () => {
            pointer.targetX = 0.5;
            pointer.targetY = 0.5;
            hoveredItem = null;
            heroSection.style.cursor = 'default';
        });

        function onResize() {
            const r = heroSection.getBoundingClientRect();
            width = Math.max(r.width, 320);
            height = Math.max(r.height, 420);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            const newDpr = Math.min(window.devicePixelRatio || 1, 2);
            renderer.setPixelRatio(newDpr);
            renderer.setSize(width, height, false);
            dustUniforms.uPixelRatio.value = newDpr;
            applyResponsivePositions();
        }

        window.addEventListener('resize', onResize);

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
                if (isVisible && !rafId) animate();
            }, { threshold: 0.05 });
            observer.observe(heroSection);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            } else if (isVisible && !rafId) {
                animate();
            }
        });

        function animate() {
            if (!isVisible || document.hidden) {
                rafId = null;
                return;
            }

            clockTime += 0.016;

            pointer.x += (pointer.targetX - pointer.x) * 0.06;
            pointer.y += (pointer.targetY - pointer.y) * 0.06;

            silkUniforms.uTime.value = clockTime;
            silkUniforms.uPointer.value.set(pointer.x, pointer.y);

            // Smooth color interpolation across silk, dust & 3D cosmetics
            silkUniforms.uColorA.value.lerp(targetColors.colorA, 0.05);
            silkUniforms.uColorB.value.lerp(targetColors.colorB, 0.05);
            silkUniforms.uColorC.value.lerp(targetColors.colorC, 0.05);
            dustUniforms.uColorA.value.lerp(targetColors.colorA, 0.05);
            dustUniforms.uColorB.value.lerp(targetColors.colorB, 0.05);
            dustUniforms.uColorC.value.lerp(targetColors.colorC, 0.05);
            keyLight.color.lerp(targetColors.light, 0.05);
            rimLight.color.lerp(targetColors.colorB, 0.05);

            lipstickObj.bulletMat.color.lerp(targetColors.lip, 0.06);
            compactObj.blushMat.color.lerp(targetColors.blush, 0.06);
            paletteObj.panMats.forEach((mat, idx) => {
                mat.color.lerp(targetColors.palette9[idx], 0.06);
            });

            // Animate pigment dust particles
            const posAttr = dustGeo.attributes.position;
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const idx = i * 3;
                const ox = dustOrigins[idx] + Math.sin(clockTime * 0.4 + i) * 0.25;
                const oy = dustOrigins[idx + 1] + Math.cos(clockTime * 0.35 + i * 1.3) * 0.22;

                const dx = worldCursor.x - dustPositions[idx];
                const dy = worldCursor.y - dustPositions[idx + 1];
                const distSq = dx * dx + dy * dy + 0.5;
                if (distSq < 7.0) {
                    dustVelocities[idx] += (dx / distSq) * 0.0022;
                    dustVelocities[idx + 1] += (dy / distSq) * 0.0022;
                }

                dustVelocities[idx] += (ox - dustPositions[idx]) * 0.004;
                dustVelocities[idx + 1] += (oy - dustPositions[idx + 1]) * 0.004;

                dustVelocities[idx] *= 0.92;
                dustVelocities[idx + 1] *= 0.92;

                dustPositions[idx] += dustVelocities[idx];
                dustPositions[idx + 1] += dustVelocities[idx + 1];
            }
            posAttr.needsUpdate = true;

            // Animate 4 floating 3D cosmetics
            cosmeticItems.forEach(item => {
                if (draggedItem !== item) {
                    item.group.rotation.x += item.velX;
                    item.group.rotation.y += item.velY;
                    item.velX += (item.idleX - item.velX) * 0.03;
                    item.velY += (item.idleY - item.velY) * 0.03;
                }

                item.group.position.y = item.baseY + Math.sin(clockTime * 0.75 + item.phase) * 0.14;

                item.bounce *= 0.86;
                const hoverBoost = hoveredItem === item ? 1.13 : 1.0;
                const bounceBoost = 1.0 + Math.sin(item.bounce * Math.PI) * 0.22;
                const targetS = (item.responsiveScale || item.baseScale) * hoverBoost * bounceBoost;

                item.group.scale.x += (targetS - item.group.scale.x) * 0.12;
                item.group.scale.y += (targetS - item.group.scale.y) * 0.12;
                item.group.scale.z += (targetS - item.group.scale.z) * 0.12;
            });

            camera.position.x += ((pointer.x - 0.5) * 0.38 - camera.position.x) * 0.04;
            camera.position.y += ((pointer.y - 0.5) * 0.22 - camera.position.y) * 0.04;
            camera.lookAt(0, 0, -0.4);

            renderer.render(scene, camera);
            rafId = requestAnimationFrame(animate);
        }

        animate();
    }

    document.addEventListener('DOMContentLoaded', initHeroThree);
})();
