// --- 首页底部方块网格墙（three.js ESM）---
// 复刻 GitHub 社区横幅：一整面浅灰白方格打底，彩色方块按原图位置散落，
// 原 Octocat 区域以浅灰占位块标记；方格扁平、留细缝，整体轻微浮动 + 鼠标视差。
import {
    Scene, PerspectiveCamera, WebGLRenderer,
    BoxGeometry, Mesh, MeshBasicMaterial, Group, Color, Clock
} from './lib/three.module.js';

(function () {
    function initFooterScene() {
        const host = document.querySelector('.footer-dots');
        if (!host) return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const renderer = new WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x000000, 0);
        host.appendChild(renderer.domElement);

        const scene = new Scene();
        const camera = new PerspectiveCamera(36, 1, 1, 100);
        camera.position.set(0, 0, 26);

        // 配色（采样自原版）
        const PALETTE = {
            D: new Color(0x3c8538), // 深绿
            G: new Color(0x70e76b), // 亮绿
            p: new Color(0xc19af7), // 紫
            k: new Color(0xf0a4df), // 粉
            b: new Color(0x9ed4fb), // 天蓝
            K: new Color(0xe6bee0), // 粉紫渐变（纯色近似）
            g: new Color(0xc7c39a), // 粉绿渐变（纯色近似）
            h: new Color(0xDCDEE3)  // 占位灰块（原 Octocat 位置）
        };

        // 背景格：白 / 极浅灰棋盘交替（对比极弱，几乎融入背景）
        const BG_A = new Color(0xFFFFFF);
        const BG_B = new Color(0xF6F7F6);

        // 方块位图：5 行 × 16 列；'.'=背景格；其余字符为彩色/占位
        const MAP = [
            ".k.D....KG......",
            "..D....pgh......",
            ".D.DGG.pGhp.....",
            "..KGkD..khD.....",
            "..b..bKbh......."
        ];
        const rows = MAP.length;
        const cols = MAP[0].length;

        // 列行间距与扁宽方块（宽约 2×高，留细缝）
        const gapX = 1.7, gapY = 0.85;
        const geo = new BoxGeometry(1.5, 0.7, 0.1);

        const cubes = [];
        const group = new Group();
        scene.add(group);

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const code = MAP[j][i] || '.';
                const isColor = code !== '.';
                const color = isColor ? PALETTE[code] : ((i + j) % 2 === 0 ? BG_A : BG_B);

                const mat = new MeshBasicMaterial({ color, transparent: true, opacity: 0.98 });
                const mesh = new Mesh(geo, mat);

                const x = (i - (cols - 1) / 2) * gapX;
                const y = (j - (rows - 1) / 2) * gapY;
                mesh.position.set(x, y, 0);

                const phase = Math.random() * Math.PI * 2;
                const floatAmp = 0.04 + Math.random() * 0.05;
                mesh.userData = { baseY: y, phase, floatAmp };

                group.add(mesh);
                cubes.push(mesh);
            }
        }

        // 鼠标视差（弱）
        let mouseX = 0, mouseY = 0;
        function onMove(e) {
            const r = host.getBoundingClientRect();
            mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
            mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
        }
        host.addEventListener('mousemove', onMove);
        host.addEventListener('mouseleave', () => { mouseX = 0; mouseY = 0; });

        // 自适应：按容器宽高比调整相机距离，整幅网格可见
        function resize() {
            const w = host.clientWidth, h = host.clientHeight;
            renderer.setSize(w, h);
            camera.aspect = w / h;
            const vFov = camera.fov * Math.PI / 180;
            const halfW = (cols - 1) / 2 * gapX;
            const halfH = (rows - 1) / 2 * gapY;
            const distH = halfH / Math.tan(vFov / 2);
            const distW = halfW / (Math.tan(vFov / 2) * camera.aspect);
            camera.position.z = Math.max(distH, distW) + 1.5;
            camera.updateProjectionMatrix();
        }
        resize();
        window.addEventListener('resize', resize);

        const clock = new Clock();
        let rafId = null;

        function animate() {
            rafId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            cubes.forEach(m => {
                const u = m.userData;
                if (!reduceMotion) {
                    m.position.y = u.baseY + Math.sin(t * 0.9 + u.phase) * u.floatAmp;
                }
            });

            group.rotation.y += (mouseX * 0.08 - group.rotation.y) * 0.05;
            group.rotation.x += (-mouseY * 0.05 - group.rotation.x) * 0.05;

            renderer.render(scene, camera);
        }
        animate();

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(en => {
                    if (en.isIntersecting) {
                        if (!rafId) animate();
                    } else {
                        if (rafId) cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                });
            }, { threshold: 0.02 });
            io.observe(host);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFooterScene);
    } else {
        initFooterScene();
    }
})();
