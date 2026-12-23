// --- 首页底部 GitHub 马赛克网格组件（纯 HTML/CSS/JS，无外部依赖）---
(function () {
    function initMosaic() {
        const mosaic = document.getElementById('mosaic');
        if (!mosaic) return;
        const grid = document.getElementById('grid');
        const slot = document.getElementById('slot');
        const cursor = document.getElementById('cursor');
        const cs = getComputedStyle(mosaic);
        const v = n => cs.getPropertyValue(n).trim();

        /* 截图帧逐格取样：16 列 × 8 行
           . 白  g 浅灰1  G 浅灰2  P 粉  D 深绿  L 亮绿  U 紫  B 蓝
           1 粉紫渐变贴图  2 黄绿渐变贴图  b 淡蓝渐变（光标轨迹淡出态） */
        const MAP = [
            '..............g.',
            '.P.D..gG.....g.G',
            '..D.....1L...g..',
            '.D.DLL.U........',
            '...2P...L.U.....',
            '..1L.D...P.Dg...',
            '.gB...b.B.B.gg.g',
            '.G....b1.....ggG'
        ];
        const COLS = 16, ROWS = 8;
        const PALETTE = ['#F0A4DF', '#3C8538', '#70E76B', '#C19AF7', '#9ED4FB'];
        const FILL = {
            'P': { bg: v('--c-pink') }, 'D': { bg: v('--c-green') }, 'L': { bg: v('--c-greenLight') },
            'U': { bg: v('--c-purple') }, 'B': { bg: v('--c-blue') },
            'g': { bg: v('--c-gray1') }, 'G': { bg: v('--c-gray2') },
            '1': { img: v('--grad-1') }, '2': { img: v('--grad-2') },
            'b': { bg: 'linear-gradient(135deg,' + v('--c-fadeBlue') + ',#EAD6E8)' }
        };

        const cells = [];
        let revealOrder = 0;
        MAP.forEach((line, r) => {
            [...line].forEach((ch, c) => {
                const cell = document.createElement('div');
                cell.className = 'gh-cell' + (c === COLS - 1 ? ' is-last-col' : '') + (r === ROWS - 1 ? ' is-last-row' : '');
                cell.dataset.c = c; cell.dataset.r = r;
                const base = document.createElement('div'); base.className = 'gh-layer gh-base';
                const color = document.createElement('div'); color.className = 'gh-layer gh-color';
                const hover = document.createElement('div'); hover.className = 'gh-layer gh-hover';
                const trail = document.createElement('div'); trail.className = 'gh-layer gh-trail';
                const f = FILL[ch];
                if (f) {
                    if (f.bg) color.style.background = f.bg;
                    if (f.img) color.style.backgroundImage = f.img;
                    color.style.setProperty('--d', (revealOrder++ * .045) + 's');
                } else {
                    color.style.display = 'none';
                }
                cell.append(base, color, hover, trail);
                grid.appendChild(cell);
                cells.push({ el: cell, color, hover, trail, c, r });
            });
        });

        if (new URLSearchParams(location.search).get('slot') === 'demo') {
            const d = document.createElement('div');
            d.className = 'gh-slot__demo'; d.textContent = 'LOGO';
            slot.appendChild(d);
        }

        const at = (c, r) => cells[r * COLS + c];
        let active = [];
        function setHover(list) {
            active.forEach(o => { o.hover.style.opacity = '0'; });
            active = [];
            list.forEach((o, i) => {
                const col = PALETTE[(2 * o.r + o.c) % PALETTE.length];
                o.hover.style.background = col;
                o.hover.style.opacity = i === 0 ? '1' : '.72';
                active.push(o);
            });
        }
        function flash(o) {
            o.trail.style.background = PALETTE[(o.c + 3 * o.r) % PALETTE.length];
            o.trail.classList.remove('is-flash');
            void o.trail.offsetWidth;
            o.trail.classList.add('is-flash');
        }
        let last = null;
        grid.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch') return;
            const cell = e.target.closest('.gh-cell');
            if (!cell) return;
            const c = +cell.dataset.c, r = +cell.dataset.r;
            const o = at(c, r);
            if (o !== last) {
                last = o;
                const list = [o];
                [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
                    const n = at(c + dc, r + dr); if (n) list.push(n);
                });
                setHover(list);
                flash(o);
            }
        });
        grid.addEventListener('pointerleave', () => { last = null; setHover([]); });
        mosaic.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch') return;
            const b = mosaic.getBoundingClientRect();
            cursor.style.transform = 'translate(' + (e.clientX - b.left) + 'px,' + (e.clientY - b.top) + 'px)';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMosaic);
    } else {
        initMosaic();
    }
})();
