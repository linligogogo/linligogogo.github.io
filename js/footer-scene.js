// --- 首页底部 3D 方块场景（three.js ESM）---
// 浅灰方块铺满背景，中央品牌紫方块聚拢成小鸟轮廓；方块在空间缓慢浮动错落，鼠标轻微视差。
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

        // 灯光：环境光打底 + 方向光打出顶面/侧面明暗，体现立体厚度
        scene.add(new AmbientLight(0xffffff, 0.72));
        const dir = new DirectionalLight(0xffffff, 1.1);
        dir.position.set(6, 10, 12);
        scene.add(dir);

        // 站点配色
        const COL_BRAND = new Color(0x6461F1);
        const COL_BRAND2 = new Color(0x8B5CF6);
        const COL_GRAY = new Color(0xD9D9DE);
        const COL_GRAY2 = new Color(0xEAECF0);

        // 像素飞鸟位图（13×7，展翅造型：两翼上扬展开，尾羽下收）
        const BIRD = [
            "1000001000001",
            "1100111110011",
            "0111111111110",
            "0011111111100",
            "0001111111000",
            "0000111100000",
            "0000011000000"
        ];
        const birdW = BIRD[0].length, birdH = BIRD.length;

        // 网格布局：横向列数、纵向行数、间距
        const cols = 15, rows = 7;
        const gapX = 3.0, gapY = 3.0;
        const geo = new BoxGeometry(1.6, 1.6, 1.6);
        const geoBg = new BoxGeometry(1.15, 1.15, 1.15);

        // 计算每格是否属于小鸟（中央定位）
        function isBird(i, j) {
            const ox = Math.round((cols - birdW) / 2);
            const oy = Math.round((rows - birdH) / 2);
            const gi = i - ox, gj = j - oy;
            if (gi < 0 || gj < 0 || gi >= birdW || gj >= birdH) return false;
            return BIRD[gj][gi] === "1";
        }

        const cubes = [];
        const group = new Group();
        scene.add(group);

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const x = (i - (cols - 1) / 2) * gapX;
                const y = (j - (rows - 1) / 2) * gapY;
                const bird = isBird(i, j);

                let color;
                if (bird) {
                    color = (j + i) % 2 === 0 ? COL_BRAND : COL_BRAND2;
                } else {
                    color = (j + i) % 2 === 0 ? COL_GRAY : COL_GRAY2;
                }

                const mat = new MeshLambertMaterial({
                    color,
                    transparent: true,
                    opacity: bird ? 0.96 : 0.42
                });
                const mesh = new Mesh(bird ? geo : geoBg, mat);

                // 鸟块靠前、背景灰块在 z 方向错落，形成纵深
                const z = bird ? 0.9 : (Math.random() - 0.5) * 3.0;
                mesh.position.set(x, y, z);

                const phase = Math.random() * Math.PI * 2;
                const floatAmp = bird ? 0.12 : 0.18 + Math.random() * 0.18;
                mesh.userData = { baseY: y, phase, floatAmp, bird };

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

        // 自适应
        function resize() {
            const w = host.clientWidth, h = host.clientHeight;
            renderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        }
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
