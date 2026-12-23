// --- 首页底部 3D 方块场景（three.js ESM）---
// 1:1 复刻 GitHub 社区横幅：扁平方块网格，多彩方块按原图位置分布，右侧留白；
// 原 Octocat 形象区域以浅灰占位块标记；方块在三维空间轻微浮动，鼠标移动整体视差跟随。
import {
    Scene, PerspectiveCamera, WebGLRenderer, AmbientLight, DirectionalLight,
    BoxGeometry, Mesh, MeshLambertMaterial, Group, Color, Clock
} from './lib/three.module.js';

(function () {
    function initFooterScene() {
        const host = document.querySelector('.footer-dots');
        if (!host) return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        // 渲染器
        const renderer = new WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x000000, 0);
        host.appendChild(renderer.domElement);

        const scene = new Scene();
        const camera = new PerspectiveCamera(36, 1, 1, 100);
        camera.position.set(0, 0, 26);

        // 灯光：环境光打底 + 方向光轻微打出顶面明暗
        scene.add(new AmbientLight(0xffffff, 0.88));
        const dir = new DirectionalLight(0xffffff, 0.55);
        dir.position.set(6, 10, 12);
        scene.add(dir);

        // 逐格提取自原版截图的配色
        const PALETTE = {
            D: new Color(0x3c8538), // 深绿
            G: new Color(0x70e76b), // 亮绿
            p: new Color(0xc19af7), // 紫
            k: new Color(0xf0a4df), // 粉
            b: new Color(0x9ed4fb), // 天蓝
            K: new Color(0xe6bee0), // 粉紫渐变（纯色近似）
            g: new Color(0xc7c39a), // 粉绿渐变（纯色近似）
            h: new Color(0xDCDEE3), // 占位灰块（原 Octocat 位置）
            ',': new Color(0xedf0ee) // 淡灰点缀块
        };

        // 方块位图：8 行 × 15 列；'.'=留白不画，h=占位块，','=淡灰点缀
        const MAP = [
            "D...g..........",
            ".k.D..,,.......",
            "..D..pD........",
            ".D.DGGhh..,....",
            "p..gk.hhG.,....",
            "..KG.Dhh....,..",
            ".bb...b.,.,.,..",
            "kD.....K.....,."
        ];
        const rows = MAP.length;
        const cols = MAP[0].length;

        // 原图方块为扁矩形（宽≈2.08×高），行列间距同比例
        const gapX = 2.9, gapY = 1.35;
        const geo = new BoxGeometry(1.9, 0.92, 0.6);
        const geoBg = new BoxGeometry(1.7, 0.8, 0.5);

        const cubes = [];
        const group = new Group();
        scene.add(group);

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const code = MAP[j][i] || '.';
                if (code === '.') continue; // 留白
                const color = PALETTE[code];
                const isColor = code !== ',' && code !== 'h';
                const x = (i - (cols - 1) / 2) * gapX;
                const y = (j - (rows - 1) / 2) * gapY;

                const mat = new MeshLambertMaterial({
                    color,
                    transparent: true,
                    opacity: code === ',' ? 0.5 : 0.96
                });
                const mesh = new Mesh(isColor || code === 'h' ? geo : geoBg, mat);

                // 方块基本保持同一平面，仅轻微 z 错落
                const z = (isColor || code === 'h') ? 0.5 : (Math.random() - 0.5) * 1.0;
                mesh.position.set(x, y, z);

                const phase = Math.random() * Math.PI * 2;
                const floatAmp = 0.1 + Math.random() * 0.12;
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
