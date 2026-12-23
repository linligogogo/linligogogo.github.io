// --- 首页底部 3D 方块场景（three.js ESM）---
// 复刻 GitHub 社区横幅：规整方格网格，多彩方块集中左侧，右侧浅灰留白；
// 原 Octocat 形象位置以浅灰占位块标记；方块在三维空间轻微浮动，鼠标移动整体视差跟随。
import {
    Scene, PerspectiveCamera, WebGLRenderer, AmbientLight, DirectionalLight,
    BoxGeometry, Mesh, MeshLambertMaterial, Group, Color, Clock
} from './lib/three.module.js';

(function () {
    function initFooterScene() {
        const host = document.querySelector('.footer-dots');
        if (!host) return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const W = host.clientWidth || 968;
        const H = host.clientHeight || 130;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        // 渲染器
        const renderer = new WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(dpr);
        renderer.setSize(W, H);
        renderer.setClearColor(0x000000, 0);
        host.appendChild(renderer.domElement);

        const scene = new Scene();
        const camera = new PerspectiveCamera(36, W / H, 1, 100);
        camera.position.set(0, 0, 26);

        // 灯光：环境光打底 + 方向光打出顶面/侧面明暗
        scene.add(new AmbientLight(0xffffff, 0.72));
        const dir = new DirectionalLight(0xffffff, 1.1);
        dir.position.set(6, 10, 12);
        scene.add(dir);

        // 原版多彩配色；'.'=淡灰铺底块，','=点缀灰块，h=占位灰块
        const PALETTE = {
            g: new Color(0x2E7D32), // 深绿
            G: new Color(0x4ADE60), // 亮绿
            p: new Color(0xB794F6), // 紫
            P: new Color(0xF6A8C9), // 粉
            b: new Color(0x90CDF4), // 天蓝
            '.': new Color(0xE6E8EC), // 淡灰铺底块
            ',': new Color(0xDCDEE3), // 点缀灰块
            h: new Color(0xCFD2D8) // 占位灰块（原 Octocat 位置）
        };

        // 方块位图：6 行 × 16 列；淡灰网格铺满，彩色集中左侧，右侧淡灰留白；h 为占位块
        const MAP = [
            ".,G.............",
            "g.,h.PG.........",
            "p.,h.G..........",
            "p..,G...........",
            ".,b.............",
            ".,b............."
        ];
        const rows = MAP.length;
        const cols = MAP[0].length;

        const gapX = 2.9, gapY = 3.1;
        const geo = new BoxGeometry(1.55, 1.55, 1.55);
        const geoBg = new BoxGeometry(1.3, 1.3, 1.3);

        const cubes = [];
        const group = new Group();
        scene.add(group);

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const code = MAP[j][i] || '.';
                const color = PALETTE[code];
                const isColor = code !== '.' && code !== ',' && code !== 'h';
                const x = (i - (cols - 1) / 2) * gapX;
                const y = (j - (rows - 1) / 2) * gapY;

                const mat = new MeshLambertMaterial({
                    color,
                    transparent: true,
                    opacity: code === '.' ? 0.22 : (code === ',' ? 0.4 : 0.95)
                });
                const mesh = new Mesh(isColor || code === 'h' ? geo : geoBg, mat);

                // 彩色/占位块略靠前，淡灰块在 z 方向错落
                const z = (isColor || code === 'h') ? 0.8 : (Math.random() - 0.5) * 2.4;
                mesh.position.set(x, y, z);

                const phase = Math.random() * Math.PI * 2;
                const floatAmp = 0.14 + Math.random() * 0.16;
                mesh.userData = { baseY: y, phase, floatAmp };

                group.add(mesh);
                cubes.push(mesh);
            }
        }

        // 鼠标视差
        let mouseX = 0, mouseY = 0;
        function onMove(e) {
            const r = host.getBoundingClientRect();
            mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
            mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
        }
        host.addEventListener('mousemove', onMove);
        host.addEventListener('mouseleave', () => { mouseX = 0; mouseY = 0; });

        // 自适应：根据容器宽高比调整相机距离，保证整幅方块可见
        function resize() {
            const w = host.clientWidth, h = host.clientHeight;
            renderer.setSize(w, h);
            camera.aspect = w / h;
            const vFov = camera.fov * Math.PI / 180;
            const halfW = (cols - 1) / 2 * gapX;
            const halfH = (rows - 1) / 2 * gapY;
            const distH = halfH / Math.tan(vFov / 2);
            const distW = halfW / (Math.tan(vFov / 2) * camera.aspect);
            camera.position.z = Math.max(distH, distW) + 2;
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

            // 整体随鼠标轻微视差倾斜与平移
            group.rotation.y += (mouseX * 0.12 - group.rotation.y) * 0.05;
            group.rotation.x += (-mouseY * 0.08 - group.rotation.x) * 0.05;
            group.position.x += (mouseX * 0.6 - group.position.x) * 0.05;

            renderer.render(scene, camera);
        }
        animate();

        // 离开视口时停止渲染，节省性能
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
