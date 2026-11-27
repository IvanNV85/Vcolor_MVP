/* ==========================================================================
   V-color — Interactive Beauty Lab Module
   Handles:
   1. Live Draping Color Palette Tinting
   2. Quick Undertone Diagnostic Lab (30s Mini-Quiz)
   3. 12-Season Interactive Chromatic Wheel
   ========================================================================== */

(function () {
    'use strict';

    /* ==========================================================================
       1. DATA DEFINITIONS: 12 SUB-SEASONS CHROMATIC REPOSITORY
       ========================================================================== */
    const SEASONS_DATA = {
        'light-spring': {
            id: 'light-spring',
            name: 'Xuân Dịu Tươi (Light Spring)',
            family: 'spring',
            temperature: 'Ấm nhẹ (Warm)',
            value: 'Rất sáng (High)',
            chroma: 'Trong trẻo (Clear)',
            description: 'Nước da trắng sáng với tầng vi mạch đào phớt, tỏa sáng rực rỡ nhất trong các sắc màu thanh tân nhẹ nhàng như nắng sớm mai.',
            bestColors: [
                { hex: '#F8B195', name: 'Đào San Hô' },
                { hex: '#F8E9A1', name: 'Vàng Bơ Mịn' },
                { hex: '#A8E6CF', name: 'Xanh Bạc Hà' },
                { hex: '#FFD3B6', name: 'Mơ Chín Mọng' },
                { hex: '#FFAAA5', name: 'Hồng Phấn Mơ' }
            ],
            cautionColors: [
                { hex: '#0F172A', name: 'Đen Tuyệt Đối' },
                { hex: '#4A0E17', name: 'Mận Đậm Burgundy' }
            ],
            bestMetal: 'Vàng nhạt (Light Yellow Gold) & Vàng hồng',
            recommendedProduct: {
                name: 'YSL Rouge Pur Couture #1966',
                category: 'Son Thỏi Velvet',
                matchRate: '96%'
            }
        },
        'warm-spring': {
            id: 'warm-spring',
            name: 'Xuân Nồng Ấm (Warm Spring)',
            family: 'spring',
            temperature: 'Ấm thuần túy (True Warm)',
            value: 'Trung bình sáng (Mid-High)',
            chroma: 'Rực rỡ tươi vui (Vibrant)',
            description: 'Làn da ánh mật ong ấm áp kết hợp hoàn mỹ cùng các tone màu vàng kim, cam tươi và san hô bùng cháy sức sống.',
            bestColors: [
                { hex: '#F67280', name: 'San Hô Rực' },
                { hex: '#FF8C42', name: 'Cam Quýt Ấm' },
                { hex: '#F9C74F', name: 'Vàng Nghệ Tây' },
                { hex: '#90BE6D', name: 'Xanh Lá Tươi' },
                { hex: '#F3722C', name: 'Cam Cà Rốt' }
            ],
            cautionColors: [
                { hex: '#1E3A8A', name: 'Xanh Navy Lạnh' },
                { hex: '#9CA3AF', name: 'Xám Tro Nhạt' }
            ],
            bestMetal: 'Vàng 18K Yellow Gold nguyên chất',
            recommendedProduct: {
                name: 'Rom&nd Glasting Water Tint #04',
                category: 'Son Tint Bóng Mọng',
                matchRate: '98%'
            }
        },
        'clear-spring': {
            id: 'clear-spring',
            name: 'Xuân Sắc Nét (Clear Spring)',
            family: 'spring',
            temperature: 'Ấm có tương phản (Warm-Neutral)',
            value: 'Sáng trong (Bright)',
            chroma: 'Độ thuần sắc tối đa (Ultra Clear)',
            description: 'Đặc trưng bởi độ tương phản cao giữa màu tóc, tròng mắt và nước da. Càng dùng màu tươi tắn sắc sảo càng tôn thần thái.',
            bestColors: [
                { hex: '#FF0054', name: 'Đỏ San Hô Neon' },
                { hex: '#FF5400', name: 'Cam Lửa Rực' },
                { hex: '#FFBD00', name: 'Hoàng Yến Sáng' },
                { hex: '#00F5D4', name: 'Xanh Ngọc Lục' },
                { hex: '#7B2CBF', name: 'Tím Iris Sắc' }
            ],
            cautionColors: [
                { hex: '#6B7280', name: 'Xám Tro Đục' },
                { hex: '#78350F', name: 'Nâu Bùn Tối' }
            ],
            bestMetal: 'Vàng bóng cao cấp hoặc Vàng trắng bóng',
            recommendedProduct: {
                name: 'YSL Rouge Pur Couture The Slim',
                category: 'Son Thỏi Nhũ Mịn',
                matchRate: '97%'
            }
        },
        'light-summer': {
            id: 'light-summer',
            name: 'Hạ Dịu Mát (Light Summer)',
            family: 'summer',
            temperature: 'Lạnh nhẹ (Cool-Neutral)',
            value: 'Rất sáng (High)',
            chroma: 'Pha mờ khói (Soft)',
            description: 'Làn da trắng xanh trong veo như sứ, hòa quyện tuyệt vời cùng các gam pastel êm dịu có phủ lớp sương khói mỏng manh.',
            bestColors: [
                { hex: '#DDA7A5', name: 'Hồng Tro Pastel' },
                { hex: '#B39DDB', name: 'Tím Oải Hương' },
                { hex: '#90CAF9', name: 'Xanh Da Trời Sương' },
                { hex: '#C5CAE9', name: 'Lam Khói Mờ' },
                { hex: '#E1BEE7', name: 'Cánh Sen Mịn' }
            ],
            cautionColors: [
                { hex: '#78350F', name: 'Nâu Đất Cháy' },
                { hex: '#EA580C', name: 'Cam Gạch Đậm' }
            ],
            bestMetal: 'Bạch kim (Platinum) & Bạc 925 bóng mờ',
            recommendedProduct: {
                name: 'Chanel Rouge Allure Ink #156',
                category: 'Son Kem Lì Mịn',
                matchRate: '96%'
            }
        },
        'cool-summer': {
            id: 'cool-summer',
            name: 'Hạ Thanh Khiết (Cool Summer)',
            family: 'summer',
            temperature: 'Lạnh thuần túy (True Cool)',
            value: 'Trung bình (Medium)',
            chroma: 'Dịu dàng mờ khói (Muted)',
            description: 'Khí chất thanh tao tựa công nương châu Âu, triệt tiêu sắc tố vàng trên da với tone hồng mận sương khói và xanh lam thanh khiết.',
            bestColors: [
                { hex: '#9C27B0', name: 'Tím Thạch Anh' },
                { hex: '#3F51B5', name: 'Xanh Hoàng Gia Dịu' },
                { hex: '#009688', name: 'Xanh Ngọc Biển Khói' },
                { hex: '#E91E63', name: 'Hồng Mẫu Đơn' },
                { hex: '#607D8B', name: 'Xanh Đá Phiến' }
            ],
            cautionColors: [
                { hex: '#D97706', name: 'Vàng Mù Tạt' },
                { hex: '#B45309', name: 'Cam Đất Nồng' }
            ],
            bestMetal: 'Bạc Sterling 925 & Vàng trắng sáng',
            recommendedProduct: {
                name: 'Dior Backstage Eye Palette #003',
                category: 'Bảng Phấn Mắt 9 Ô',
                matchRate: '95%'
            }
        },
        'soft-summer': {
            id: 'soft-summer',
            name: 'Hạ Trầm Êm (Soft Summer)',
            family: 'summer',
            temperature: 'Lạnh ngả trung tính (Cool-Muted)',
            value: 'Trung bình êm dịu (Low Contrast)',
            chroma: 'Nhiều sắc xám tro (Dusty)',
            description: 'Vẻ đẹp bí ẩn với nét đài các e ấp. Hợp nhất với các màu pha khói đất trầm mặc không chói lọi.',
            bestColors: [
                { hex: '#A37081', name: 'Cánh Hồng Khô Tro' },
                { hex: '#7E82A6', name: 'Xanh Chàm Khói' },
                { hex: '#6E8B7E', name: 'Rêu Mốc Mờ' },
                { hex: '#8E737B', name: 'Nâu Xám Khói' },
                { hex: '#9E9E9E', name: 'Xám Tro Lụa' }
            ],
            cautionColors: [
                { hex: '#FF0054', name: 'Đỏ Neon' },
                { hex: '#FBBF24', name: 'Vàng Chanh Chói' }
            ],
            bestMetal: 'Vàng hồng cổ & Bạc hun mờ',
            recommendedProduct: {
                name: 'Chanel Rouge Allure Ink #156',
                category: 'Son Kem Lì Mịn',
                matchRate: '99%'
            }
        },
        'soft-autumn': {
            id: 'soft-autumn',
            name: 'Thu Dịu Nhẹ (Soft Autumn)',
            family: 'autumn',
            temperature: 'Ấm ngả trung tính (Warm-Muted)',
            value: 'Trung bình ấm (Low-Mid Contrast)',
            chroma: 'Độ đục pha khói êm (Muted/Chroma Thấp)',
            description: 'Hệ sắc diện quý phái bậc nhất của phụ nữ Á Đông. Tôn sáng nước da với màu đất nung, cát sa mạc ấm và xanh ô liu dịu.',
            bestColors: [
                { hex: '#B85B35', name: 'Đỏ Gạch Cháy' },
                { hex: '#D48C46', name: 'Hổ Phách Ấm' },
                { hex: '#6C5B3D', name: 'Rêu Ô Liu Trầm' },
                { hex: '#BCA371', name: 'Cát Sa Mạc Vàng' },
                { hex: '#8C564B', name: 'Nâu Quế Ấm' }
            ],
            cautionColors: [
                { hex: '#2563EB', name: 'Xanh Điện Electric' },
                { hex: '#E11D48', name: 'Hồng Cánh Sen Chói' }
            ],
            bestMetal: 'Vàng 18K Khắc Họa Tiết, Champagne Gold',
            recommendedProduct: {
                name: 'YSL The Slim #1966 & NARS Orgasm',
                category: 'Bộ Đôi Hoàn Mỹ',
                matchRate: '99%'
            }
        },
        'warm-autumn': {
            id: 'warm-autumn',
            name: 'Thu Nồng Ấm (Warm Autumn)',
            family: 'autumn',
            temperature: 'Ấm nồng đậm đà (True Warm)',
            value: 'Trung bình sâu (Mid-Deep)',
            chroma: 'Phong phú trầm mượt (Rich)',
            description: 'Lộng lẫy và kiêu hãnh với tone lá phong đỏ rực, bí đỏ chín mọng và ánh đồng cổ điển quyền quý.',
            bestColors: [
                { hex: '#C84B31', name: 'Lá Phong Thu' },
                { hex: '#D97706', name: 'Bí Đỏ Nung' },
                { hex: '#B45309', name: 'Nâu Đồng Cổ' },
                { hex: '#4D7C0F', name: 'Rêu Rừng Sâu' },
                { hex: '#9A3412', name: 'Gỉ Sắt Quý Tộc' }
            ],
            cautionColors: [
                { hex: '#3B82F6', name: 'Xanh Dương Lạnh' },
                { hex: '#EC4899', name: 'Hồng Baby Lạnh' }
            ],
            bestMetal: 'Vàng thau cổ (Antique Brass) & Vàng đậm 24K',
            recommendedProduct: {
                name: 'Sulwhasoo Cushion Glow #23N',
                category: 'Phấn Nước Ánh Kim',
                matchRate: '98%'
            }
        },
        'deep-autumn': {
            id: 'deep-autumn',
            name: 'Thu Sâu Lắng (Deep Autumn)',
            family: 'autumn',
            temperature: 'Ấm ngả tối sâu (Warm-Dark)',
            value: 'Đậm sâu (Deep Value)',
            chroma: 'Đậm đặc cuốn hút (Intense)',
            description: 'Quyền lực và quyến rũ bậc nhất. Tôn đường nét sắc sảo với nâu chocolate, xanh cổ vịt và đỏ hạt dẻ nồng ấm.',
            bestColors: [
                { hex: '#451A03', name: 'Nâu Chocolate Đắng' },
                { hex: '#7F1D1D', name: 'Đỏ Hạt Dẻ Đậm' },
                { hex: '#14532D', name: 'Xanh Ngọc Lục Bảo Tối' },
                { hex: '#78350F', name: 'Nâu Da Bò Cũ' },
                { hex: '#831843', name: 'Mận Nồng Đậm' }
            ],
            cautionColors: [
                { hex: '#FDE047', name: 'Vàng Pastel Nhạt' },
                { hex: '#BFDBFE', name: 'Lam Nhạt Pastel' }
            ],
            bestMetal: 'Đồng đỏ (Bronze), Vàng cổ Antique Gold',
            recommendedProduct: {
                name: 'YSL Rouge Pur Couture The Slim #1966',
                category: 'Son Thỏi Lì Nhung',
                matchRate: '97%'
            }
        },
        'deep-winter': {
            id: 'deep-winter',
            name: 'Đông Huyền Bí (Deep Winter)',
            family: 'winter',
            temperature: 'Lạnh ngả tối sâu (Cool-Dark)',
            value: 'Đậm sâu tương phản cao (Deep)',
            chroma: 'Sắc sảo rõ nét (Rich Contrast)',
            description: 'Sự tương phản kịch tính giữa làn da trắng lạnh và mái tóc đen nhánh. Hợp tuyệt đối với đen tuyền và đỏ rượu Bordeaux.',
            bestColors: [
                { hex: '#0F172A', name: 'Đen Huyền Nhung' },
                { hex: '#880E25', name: 'Đỏ Ruby Quý Tộc' },
                { hex: '#1E1B4B', name: 'Xanh Chàm Đêm' },
                { hex: '#31103F', name: 'Tím Cà Đậm Sâu' },
                { hex: '#134E4A', name: 'Xanh Rừng Thông Tối' }
            ],
            cautionColors: [
                { hex: '#F59E0B', name: 'Vàng Cam Mù Tạt' },
                { hex: '#D97706', name: 'Cam Nâu Đất' }
            ],
            bestMetal: 'Bạch kim bóng, Vàng trắng, Bạc đen',
            recommendedProduct: {
                name: 'Chanel Rouge Allure Ink',
                category: 'Son Kem Lì Đậm Sắc',
                matchRate: '96%'
            }
        },
        'cool-winter': {
            id: 'cool-winter',
            name: 'Đông Băng Giá (Cool Winter)',
            family: 'winter',
            temperature: 'Lạnh buốt tuyệt đối (True Cool)',
            value: 'Tương phản cực đại (High Contrast)',
            chroma: 'Trong vắt băng sương (Pure Frost)',
            description: 'Sở hữu thần thái kiêu sa tựa nữ vương băng tuyết. Sắc lạnh của trang sức bạch kim và lam sapphire tôn bật làn da không tì vết.',
            bestColors: [
                { hex: '#0D47A1', name: 'Lam Sapphire Băng' },
                { hex: '#C2185B', name: 'Hồng Fuchsia Sắc' },
                { hex: '#4A148C', name: 'Tím Thạch Anh Tối' },
                { hex: '#004D40', name: 'Xanh Ngọc Lạnh' },
                { hex: '#FFFFFF', name: 'Trắng Tuyết Tinh Khôi' }
            ],
            cautionColors: [
                { hex: '#B45309', name: 'Cam Đất Nồng' },
                { hex: '#CA8A04', name: 'Vàng Đất Khô' }
            ],
            bestMetal: 'Bạch kim (Platinum) sáng bóng như gương',
            recommendedProduct: {
                name: 'Rom&nd Glasting Water Tint',
                category: 'Son Bóng Mọng Nước',
                matchRate: '95%'
            }
        },
        'clear-winter': {
            id: 'clear-winter',
            name: 'Đông Sắc Nét (Clear Winter)',
            family: 'winter',
            temperature: 'Lạnh tương phản cao (Bright Cool)',
            value: 'Sáng trong rực rỡ (Bright & Clear)',
            chroma: 'Thuần sắc tuyệt đối (High Chroma)',
            description: 'Đôi mắt có ánh nhìn sắc lẹm cuốn hút. Tỏa sáng trong các gam màu tương phản giật gân giữa trắng tinh, đen tuyền và đỏ tươi thẫm.',
            bestColors: [
                { hex: '#E11D48', name: 'Đỏ Thẫm Tương Phản' },
                { hex: '#2563EB', name: 'Lam Điện Quang Sắc' },
                { hex: '#10B981', name: 'Lục Bảo Sáng Trong' },
                { hex: '#9333EA', name: 'Tím Neon Sang Trọng' },
                { hex: '#020617', name: 'Đen Obsidian' }
            ],
            cautionColors: [
                { hex: '#78716C', name: 'Xám Be Đục' },
                { hex: '#A8A29E', name: 'Nâu Xỉn Mờ' }
            ],
            bestMetal: 'Kim cương nẹp Bạch kim sáng bóng',
            recommendedProduct: {
                name: 'Dior Backstage Eye Palette',
                category: 'Bảng Phấn Mắt Haute Couture',
                matchRate: '96%'
            }
        }
    };

    /* ==========================================================================
       2. QUICK UNDERTONE DIAGNOSTIC LAB (30s MINI-QUIZ CONTROLLER)
       ========================================================================== */
    function initQuickDiagnosticLab() {
        const modal = document.getElementById('diagnosticModal');
        const openBtns = document.querySelectorAll('.open-diagnostic-quiz');
        const closeBtn = document.getElementById('closeDiagnosticModal');
        const stepContainers = document.querySelectorAll('.diagnostic-step');
        const nextBtns = document.querySelectorAll('.quiz-next-btn');
        const prevBtns = document.querySelectorAll('.quiz-prev-btn');
        const resultSection = document.getElementById('diagnosticResultSection');
        const questionsSection = document.getElementById('diagnosticQuestionsSection');

        if (!modal) return;

        let answers = {
            veins: null,
            sun: null,
            jewelry: null
        };
        let currentStep = 1;

        // Open Modal
        openBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                resetQuiz();
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            });
        });

        // Close Modal
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            });
        }

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        });

        // Option selection
        const optionCards = document.querySelectorAll('.quiz-option-card');
        optionCards.forEach(card => {
            card.addEventListener('click', function () {
                const step = this.closest('.diagnostic-step');
                const field = this.getAttribute('data-field');
                const val = this.getAttribute('data-val');

                // Mark active option
                step.querySelectorAll('.quiz-option-card').forEach(c => {
                    c.classList.remove('border-primary', 'bg-primary-container/20', 'ring-2', 'ring-primary');
                    c.querySelector('.option-indicator')?.classList.replace('bg-primary', 'bg-surface-container-high');
                });

                this.classList.add('border-primary', 'bg-primary-container/20', 'ring-2', 'ring-primary');
                this.querySelector('.option-indicator')?.classList.replace('bg-surface-container-high', 'bg-primary');

                answers[field] = val;

                // Auto advance after 250ms for snappy feel
                setTimeout(() => {
                    if (currentStep < 3) {
                        goToStep(currentStep + 1);
                    } else {
                        calculateResults();
                    }
                }, 220);
            });
        });

        function goToStep(step) {
            currentStep = step;
            stepContainers.forEach(container => {
                const cStep = parseInt(container.getAttribute('data-step'), 10);
                if (cStep === step) {
                    container.classList.remove('hidden');
                    container.classList.add('flex');
                } else {
                    container.classList.add('hidden');
                    container.classList.remove('flex');
                }
            });

            // Update Progress Bar
            const bar = document.getElementById('quizProgressBar');
            if (bar) bar.style.width = `${(step / 3) * 100}%`;
            const stepLabel = document.getElementById('quizStepLabel');
            if (stepLabel) stepLabel.textContent = `Bước 0${step} / 03`;
        }

        function resetQuiz() {
            answers = { veins: null, sun: null, jewelry: null };
            currentStep = 1;
            optionCards.forEach(c => {
                c.classList.remove('border-primary', 'bg-primary-container/20', 'ring-2', 'ring-primary');
                c.querySelector('.option-indicator')?.classList.replace('bg-primary', 'bg-surface-container-high');
            });
            if (questionsSection) questionsSection.classList.remove('hidden');
            if (resultSection) resultSection.classList.add('hidden');
            goToStep(1);
        }

        function calculateResults() {
            // Scoring algorithm
            let warmScore = 0;
            let coolScore = 0;

            if (answers.veins === 'warm') warmScore += 2;
            else if (answers.veins === 'cool') coolScore += 2;
            else { warmScore += 1; coolScore += 1; }

            if (answers.sun === 'warm') warmScore += 2;
            else if (answers.sun === 'cool') coolScore += 2;
            else { warmScore += 1; coolScore += 1; }

            if (answers.jewelry === 'warm') warmScore += 2;
            else if (answers.jewelry === 'cool') coolScore += 2;
            else { warmScore += 1; coolScore += 1; }

            let undertone = 'Warm Undertone (Ấm Áp)';
            let seasonKey = 'soft-autumn';
            let title = 'Mùa Thu Trầm Dịu (Soft Autumn)';
            let badgeBg = 'bg-primary-fixed text-on-primary-fixed';
            let chipColor = '#B85B35';

            if (warmScore > coolScore + 1) {
                undertone = 'Warm Undertone (Sắc Vi Mạch Ấm)';
                seasonKey = 'warm-autumn';
                title = 'Mùa Thu Nồng Ấm • Warm Autumn';
                chipColor = '#C84B31';
            } else if (coolScore > warmScore + 1) {
                undertone = 'Cool Undertone (Sắc Vi Mạch Lạnh)';
                seasonKey = 'cool-summer';
                title = 'Mùa Hạ Thanh Khiết • Cool Summer';
                badgeBg = 'bg-secondary-container text-on-secondary-container';
                chipColor = '#DDA7A5';
            } else {
                undertone = 'Neutral-Warm (Trung Tính Hòa Sắc)';
                seasonKey = 'soft-autumn';
                title = 'Mùa Thu Dịu Nhẹ • Soft Autumn';
                chipColor = '#B85B35';
            }

            // Save to localStorage for synchronization with Studio
            const preliminaryData = {
                undertone: undertone,
                seasonKey: seasonKey,
                seasonTitle: title,
                answers: answers,
                timestamp: new Date().toISOString()
            };
            try {
                localStorage.setItem('vibeColor_preliminaryResult', JSON.stringify(preliminaryData));
            } catch (err) {
                console.warn('LocalStorage unavailable', err);
            }

            // Display Results
            if (questionsSection) questionsSection.classList.add('hidden');
            if (resultSection) {
                resultSection.classList.remove('hidden');

                const resUndertone = document.getElementById('quizResultUndertone');
                const resSeason = document.getElementById('quizResultSeason');
                const resDesc = document.getElementById('quizResultDesc');
                const resChip = document.getElementById('quizResultChip');

                if (resUndertone) resUndertone.textContent = undertone;
                if (resSeason) resSeason.textContent = title;
                if (resChip) resChip.style.backgroundColor = chipColor;
                if (resDesc && SEASONS_DATA[seasonKey]) {
                    resDesc.textContent = SEASONS_DATA[seasonKey].description;
                }
            }
        }
    }

    /* ==========================================================================
       4. 12-SEASON CHROMATIC WHEEL CONTROLLER (360° INTERACTIVE WHEEL)
       ========================================================================== */
    function initChromaticWheel() {
        const wheelSegments = document.querySelectorAll('.wheel-segment');
        const wheelCenter = document.getElementById('chromaticWheelCenter');
        const detailPanel = document.getElementById('wheelDetailPanel');

        if (!wheelSegments.length) return;

        function updateSeasonView(seasonKey) {
            const data = SEASONS_DATA[seasonKey];
            if (!data) return;

            // Mark active segment
            wheelSegments.forEach(seg => {
                if (seg.getAttribute('data-season') === seasonKey) {
                    seg.classList.add('active-segment');
                    seg.setAttribute('stroke', '#775A19');
                    seg.setAttribute('stroke-width', '3');
                } else {
                    seg.classList.remove('active-segment');
                    seg.removeAttribute('stroke');
                    seg.removeAttribute('stroke-width');
                }
            });

            // Update Panel fields
            const nameEl = document.getElementById('wheelSeasonName');
            const tempEl = document.getElementById('wheelSeasonTemp');
            const descEl = document.getElementById('wheelSeasonDesc');
            const metalEl = document.getElementById('wheelSeasonMetal');
            const colorsContainer = document.getElementById('wheelBestColors');
            const cautionContainer = document.getElementById('wheelCautionColors');
            const prodName = document.getElementById('wheelProdName');
            const prodCategory = document.getElementById('wheelProdCategory');
            const prodMatch = document.getElementById('wheelProdMatch');

            if (nameEl) nameEl.textContent = data.name;
            if (tempEl) tempEl.textContent = `${data.temperature} • Value: ${data.value}`;
            if (descEl) descEl.textContent = data.description;
            if (metalEl) metalEl.textContent = data.bestMetal;

            // Render best colors swatches
            if (colorsContainer) {
                colorsContainer.innerHTML = '';
                data.bestColors.forEach(c => {
                    const dot = document.createElement('div');
                    dot.className = 'flex items-center gap-1.5 p-1 px-2 rounded-md bg-surface-container text-[11px] font-label-sm border border-outline-variant/30 shadow-2xs';
                    dot.innerHTML = `<span class="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-black/10 shrink-0" style="background-color: ${c.hex}"></span><span>${c.name}</span>`;
                    colorsContainer.appendChild(dot);
                });
            }

            // Render caution colors
            if (cautionContainer) {
                cautionContainer.innerHTML = '';
                data.cautionColors.forEach(c => {
                    const dot = document.createElement('div');
                    dot.className = 'flex items-center gap-1.5 p-1 px-2 rounded-md bg-surface-container text-[11px] font-label-sm border border-outline-variant/30 shadow-2xs opacity-80';
                    dot.innerHTML = `<span class="w-3.5 h-3.5 rounded-full shadow-inner ring-1 ring-black/10 shrink-0" style="background-color: ${c.hex}"></span><span>${c.name}</span>`;
                    cautionContainer.appendChild(dot);
                });
            }

            // Render Recommended Product
            if (prodName && data.recommendedProduct) prodName.textContent = data.recommendedProduct.name;
            if (prodCategory && data.recommendedProduct) prodCategory.textContent = data.recommendedProduct.category;
            if (prodMatch && data.recommendedProduct) prodMatch.textContent = `${data.recommendedProduct.matchRate} Khớp`;
        }

        // Attach event listeners to wheel segments
        wheelSegments.forEach(seg => {
            seg.addEventListener('click', function () {
                const key = this.getAttribute('data-season');
                updateSeasonView(key);
            });

            seg.addEventListener('mouseenter', function () {
                const key = this.getAttribute('data-season');
                updateSeasonView(key);
            });
        });

        // Initialize with default Soft Autumn
        updateSeasonView('soft-autumn');
    }

    /* ==========================================================================
       4. SUBSCRIPTION BILLING TOGGLE & PLAN SELECTION
       ========================================================================== */
    function initSubscriptionSection() {
        const billingBtns = document.querySelectorAll('.billing-toggle-btn');
        const priceEls = document.querySelectorAll('[data-price-monthly]');
        const noteEls = document.querySelectorAll('[data-note-monthly]');
        const planBtns = document.querySelectorAll('.subscribe-plan-btn');
        const toast = document.getElementById('subscriptionToast');
        const toastText = document.getElementById('subscriptionToastText');

        if (!billingBtns.length) return;

        let currentCycle = 'monthly';

        billingBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                const cycle = this.getAttribute('data-billing');
                if (!cycle || cycle === currentCycle) return;
                currentCycle = cycle;

                billingBtns.forEach(b => {
                    const active = b.getAttribute('data-billing') === cycle;
                    b.classList.toggle('bg-primary', active);
                    b.classList.toggle('text-on-primary', active);
                    b.classList.toggle('shadow-xs', active);
                    b.classList.toggle('text-on-surface-variant', !active);
                });

                priceEls.forEach(el => {
                    el.textContent = el.getAttribute(`data-price-${cycle}`);
                });
                noteEls.forEach(el => {
                    el.textContent = el.getAttribute(`data-note-${cycle}`);
                });
            });
        });

        planBtns.forEach(btn => {
            btn.addEventListener('click', function () {
                const planName = this.getAttribute('data-plan');
                const cycleLabel = currentCycle === 'annual' ? 'chu kỳ Năm (-20%)' : 'chu kỳ Tháng';
                try {
                    localStorage.setItem('vibeColor_selectedPlan', JSON.stringify({
                        plan: planName,
                        cycle: currentCycle,
                        timestamp: new Date().toISOString()
                    }));
                } catch (err) {
                    // Ignore storage errors
                }

                if (toast && toastText) {
                    toastText.textContent = `Đã ghi nhận gói ${planName} (${cycleLabel}). Bạn có thể bắt đầu quét sắc diện ngay.`;
                    toast.classList.remove('hidden');
                    toast.classList.add('flex');
                }
            });
        });
    }

    /* ==========================================================================
       INITIALIZATION
       ========================================================================== */
    document.addEventListener('DOMContentLoaded', function () {
        initQuickDiagnosticLab();
        initChromaticWheel();
        initSubscriptionSection();
    });

    // Global exports for inline triggers
    window.LumiereBeautyLab = {
        initQuickDiagnosticLab,
        initChromaticWheel,
        initSubscriptionSection,
        SEASONS_DATA
    };

})();
