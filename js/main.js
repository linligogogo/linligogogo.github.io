// ---特殊效果
window.addEventListener("mousemove", function (e) {
    document.querySelectorAll(".magical").forEach(element => {
        if (!element.querySelector(".show")) {
            element.insertAdjacentHTML("beforeend", "<div class='show'></div>");
        }
        const rect = element.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;
        element.style.setProperty("--mouse-x", `${offsetX}px`);
        element.style.setProperty("--mouse-y", `${offsetY}px`);

        const hoverElement = element.querySelector(".show");
        if (hoverElement) {
            hoverElement.style.opacity = (offsetX >= 0 && offsetX <= element.clientWidth && offsetY >= 0 && offsetY <= element.clientHeight) ? 1 : 0;
        }
    });
});


// ---邮箱复制 - 使用现代 Clipboard API
var timeoutId;
document.addEventListener("DOMContentLoaded", function () {
    var Ecopied = document.getElementById('emailCopied');
    if (Ecopied) {
        Ecopied.addEventListener("click", function () {
            clearTimeout(timeoutId);

            // 工具函数：显示复制成功提示
            function showCopiedMessage() {
                var copiedElement = document.getElementsByClassName('copied')[0];
                copiedElement.style.opacity = 1;

                timeoutId = setTimeout(function () {
                    copiedElement.style.opacity = 0;
                }, 1000);
            }

            // 工具函数：回退复制方法
            function fallbackCopy(text) {
                var inputElement = document.createElement("input");
                inputElement.value = text;
                document.body.appendChild(inputElement);
                inputElement.select();
                document.execCommand("copy");
                document.body.removeChild(inputElement);
                showCopiedMessage();
            }

            // 优先使用现代 Clipboard API
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(this.textContent)
                    .then(() => {
                        showCopiedMessage();
                    })
                    .catch(err => {
                        console.error('复制失败:', err);
                        fallbackCopy(this.textContent);
                    });
            } else {
                fallbackCopy(this.textContent);
            }
        });
    }
});


// ---移动端菜单
document.addEventListener('DOMContentLoaded', function () {
    const mainMenu = document.getElementById("main-menu").innerHTML;
    const menuPanelContent = document.getElementById("menu-panel-content");
    const menuPanel = document.getElementById("menu-panel");
    const menuExpandChild = document.getElementById("menu-expand-child");

    menuPanelContent.innerHTML = mainMenu;

    // 展开菜单
    menuExpandChild.addEventListener("click", function () {
        menuPanel.classList.add("active");
        document.body.classList.add("no-scroll");

        // 为每个菜单项添加新样式并移除原来的类
        const menuItems = menuPanelContent.querySelectorAll('li');
        menuItems.forEach(item => {
            item.classList.remove('magical', 'btn'); // 移除原来的类
            item.classList.add('active-item');       // 添加新的样式类
        });
    });

    // 点击关闭按钮时关闭菜单
    const closeButton = document.querySelector('.menu-close-btn');
    if (closeButton) {
        closeButton.addEventListener('click', function (event) {
            event.stopPropagation(); // 阻止事件冒泡
            closeMenu();  // 绑定关闭事件
        });
    }

    // 点击菜单外部区域时关闭菜单
    menuPanel.addEventListener("click", function (event) {
        // 如果点击的是关闭按钮，不在这里处理（因为已经在上面的事件处理器中处理了）
        if (event.target.classList.contains('menu-close-btn')) {
            return;
        }
        closeMenu();
    });

    // 关闭菜单的函数
    function closeMenu() {
        menuPanel.classList.remove("active");
        document.body.classList.remove("no-scroll");

        // 给菜单项添加一个小的延迟，让过渡动画完成
        setTimeout(() => {
            const menuItems = menuPanelContent.querySelectorAll('li');
            menuItems.forEach(item => {
                item.classList.remove('active-item');  // 移除新的类
                item.classList.add('magical', 'btn');  // 恢复原来的类
            });
        }, 300);  // 300ms 后恢复原样（确保过渡效果完成）
    }

    // 监听窗口宽度变化
    window.addEventListener('resize', function () {
        if (window.innerWidth > 968) {
            // 在宽度大于 968px 时，确保菜单关闭且隐藏
            closeMenu();
        }
    });
});

// ---其他
document.addEventListener("DOMContentLoaded", () => {

    // ---工具函数：节流函数，用于限制函数执行频率
    function throttle(func, delay) {
        let lastCall = 0;
        return function (...args) {
            const now = new Date().getTime();
            if (now - lastCall >= delay) {
                lastCall = now;
                func.apply(this, args);
            }
        };
    }

    // ---首页图标跟随鼠标
    const eyes = document.querySelectorAll('.eye');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (eyes.length && !reduceMotion) {
        document.addEventListener('mousemove', throttle((event) => {
            eyes.forEach(eye => {
                const mark = eye.querySelector('.eye-mark');
                if (!mark) return;
                const box = eye.getBoundingClientRect();
                const centerX = box.left + box.width / 2;
                const centerY = box.top + box.height / 2;
                const angle = Math.atan2(event.clientY - centerY, event.clientX - centerX);
                // 位移半径 = 容器宽度 * 系数，保证图形不会跑出圆形底
                const radius = box.width * 0.16;
                const dx = Math.cos(angle) * radius;
                const dy = Math.sin(angle) * radius;
                mark.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            });
        }, 16));
    }

    // ---导航栏滚动时背景模糊
    const navbar = document.getElementById('headscrollbg');
    window.onscroll = function () {
        if (window.scrollY > 0) {
            // 页面滚动超过 0px 时，设置背景模糊
            navbar.style.backdropFilter = 'blur(4px)';
            navbar.style.webkitBackdropFilter = 'blur(4px)'; // Safari 支持
        } else {
            // 页面回到顶部时，移除背景模糊
            navbar.style.backdropFilter = 'blur(0px)';
            navbar.style.webkitBackdropFilter = 'blur(0px)'; // Safari 支持
        }
    };

    // 工具函数：处理 IntersectionObserver 回调
    function handleIntersection(entries, observer, callback) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                callback(entry.target, observer);
            }
        });
    }

    // ---公共数据滚动渐进加载
    const blogObserver = new IntersectionObserver((entries, observer) => {
        handleIntersection(entries, observer, (target, obs) => {
            // 当元素进入视口时，添加 'visible' 类
            target.classList.add('visible');

            // 停止观察当前元素，防止重复应用动画
            obs.unobserve(target);
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.02 // 进入视口时触发
    });

    const items = document.querySelectorAll('.load-pro');

    items.forEach(item => {
        blogObserver.observe(item);
    });

    // ---书籍页封面懒加载
    const bookObserver = new IntersectionObserver((entries, observer) => {
        handleIntersection(entries, observer, (bookItem, obs) => {
            const coverUrl = bookItem.getAttribute('data-cover-url');  // 获取自定义的封面 URL
            const front = bookItem.querySelector('.b-front');

            if (front && coverUrl) {
                // 使用 Image 对象预加载封面图
                const img = new Image();
                img.src = coverUrl;

                // 在封面图加载完成后，替换占位图
                img.onload = () => {
                    front.style.backgroundImage = `url('${coverUrl}')`;  // 替换为实际封面图
                };

                // 停止观察当前元素，防止重复加载
                obs.unobserve(bookItem);
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.1 // 当 10% 的元素进入视口时触发
    });

    const bookItems = document.querySelectorAll('.book-item');

    bookItems.forEach(item => {
        bookObserver.observe(item);
    });

    // ---tool数据滚动倾斜
    const timelineNodes = document.querySelectorAll('.tool-list-item');

    function checkCards() {
        const viewportHeight = window.innerHeight;

        timelineNodes.forEach(node => {
            const rect = node.getBoundingClientRect();
            if (rect.top <= viewportHeight * 0.6 && rect.bottom >= 0) {
                node.classList.add('active');
            } else {
                node.classList.remove('active');
            }
        });
    }
    window.addEventListener('DOMContentLoaded', checkCards);
    window.addEventListener('scroll', checkCards);

    // ---blog页左侧滚动条
    const scrollThumb = document.querySelector('.scroll-thumb');
    if (scrollThumb) {
        window.addEventListener('scroll', throttle(() => {
            const scrollPercentage = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
            scrollThumb.style.height = `${scrollPercentage}%`;
        }, 16));
    }


    // ---work页评价
    const track = document.getElementById("rowScroll");
    let isPaused = false;

    if (track) {
        track.innerHTML += track.innerHTML;

        let scrollAmount = 0;
        function scrollCards() {
            if (!isPaused) {
                scrollAmount -= 1; // 控制滚动速度
                if (scrollAmount <= -track.scrollWidth / 2) {
                    scrollAmount = 0; // 回到起点，形成无缝循环
                }
                track.style.transform = `translateX(${scrollAmount}px)`;
            }
            requestAnimationFrame(scrollCards);
        }
        scrollCards();

        document.querySelectorAll(".review-item").forEach(card => {
            card.addEventListener("mouseenter", () => {
                isPaused = true;
                card.classList.add("hovered"); // 添加新类
            });
            card.addEventListener("mouseleave", () => {
                isPaused = false;
                card.classList.remove("hovered"); // 移除新类
            });
        });
    }

    // ---首页特性板块：左侧标题切换右侧预览卡片
    const featureCards = document.querySelectorAll('.feature-card');
    const previewItems = document.querySelectorAll('.preview-item');

    function switchPreview(index) {
        featureCards.forEach(c => c.classList.toggle('is-active', c.dataset.preview === String(index)));
        previewItems.forEach((p, i) => p.classList.toggle('preview-item-active', i == index));
    }

    featureCards.forEach(card => {
        card.addEventListener('click', () => switchPreview(card.dataset.preview));
    });

    // ---首页底部点阵：默认浅灰 + 呼吸缩放，鼠标移入按距离点亮品牌紫
    const dotsHost = document.querySelector('.footer-dots');
    if (dotsHost) {
        const canvas = document.createElement('canvas');
        dotsHost.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        const COLOR_BRAND = [100, 97, 241];   // --brand
        const COLOR_BRAND2 = [139, 92, 246];  // --brand-2
        const COLOR_BIRD = [74, 72, 190];    // 小鸟深色（站点紫加深）
        const COLOR_GRAY = [110, 110, 115];   // 次级灰
        const GAP = 26;            // 点阵间距
        const BASE_R = 2.6;        // 默认点半径
        const HOVER_RADIUS = 110;  // 鼠标点亮半径
        let dots = [];
        // 像素飞鸟位图（13×7，展翅：双翅上扬+中部身体+右侧尖尾）
        const BIRD = [
            "1000001000001",
            "0110011100110",
            "0011111111100",
            "0001111111110",
            "0011111111100",
            "0110011100110",
            "1000001000001"
        ];
        let birdCells = [];
        let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        let mouse = { x: -9999, y: -9999, inside: false };
        let rafId = null;
        let phase = 0;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function buildDots() {
            dots = [];
            for (let y = GAP / 2; y < H; y += GAP) {
                for (let x = GAP / 2; x < W; x += GAP) {
                    dots.push({ x, y });
                }
            }
            // 小鸟按网格居中定位
            const bw = BIRD[0].length, bh = BIRD.length;
            const ox = (W - bw * GAP) / 2;
            const oy = (H - bh * GAP) / 2;
            birdCells = [];
            BIRD.forEach((row, j) => {
                row.split("").forEach((ch, i) => {
                    if (ch === "1") {
                        birdCells.push({ x: ox + i * GAP + GAP / 2, y: oy + j * GAP + GAP / 2 });
                    }
                });
            });
        }

        function resize() {
            const rect = dotsHost.getBoundingClientRect();
            W = rect.width; H = rect.height;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            canvas.style.width = W + 'px';
            canvas.style.height = H + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buildDots();
        }

        function cellColor(t, base) {
            return t > 0
                ? COLOR_BRAND2.map((v, i) => Math.round(v + (COLOR_BRAND[i] - v) * t))
                : base;
        }

        function dotT(px, py) {
            if (!mouse.inside) return 0;
            const dist = Math.hypot(px - mouse.x, py - mouse.y);
            if (dist >= HOVER_RADIUS) return 0;
            const t = 1 - dist / HOVER_RADIUS;
            return t * t;
        }

        function draw() {
            // 呼吸缩放：0.96 ↔ 1.04，透明度 0.8 ↔ 1
            phase += 0.035;
            const breathe = reduceMotion ? 1 : 0.5 + 0.5 * Math.sin(phase);
            const scale = 0.96 + 0.08 * breathe;
            const baseOpacity = 0.34 + 0.1 * breathe;

            ctx.clearRect(0, 0, W, H);
            const cx = W / 2, cy = H / 2;
            const birdSet = new Set(birdCells.map(b => `${Math.round(b.x)},${Math.round(b.y)}`));

            // 背景浅灰点阵（跳过小鸟格）
            dots.forEach(d => {
                if (birdSet.has(`${Math.round(d.x)},${Math.round(d.y)}`)) return;
                const dx = d.x - cx, dy = d.y - cy;
                const px = cx + dx * scale, py = cy + dy * scale;
                const t = dotT(px, py);
                const edge = Math.min(px / W, (W - px) / W);
                const fade = Math.min(1, edge / 0.12);

                const r = BASE_R + (BASE_R * 0.7) * t;
                const o = (t > 0 ? 0.85 : baseOpacity) * fade;
                const c = cellColor(t, COLOR_GRAY);
                ctx.beginPath();
                ctx.arc(px, py, r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${o})`;
                ctx.fill();
            });

            // 像素小鸟：深色站点紫实心、点更大更实，整体随呼吸轻微放大
            const birdPulse = reduceMotion ? 1 : 0.92 + 0.08 * breathe;
            birdCells.forEach(b => {
                const dx = b.x - cx, dy = b.y - cy;
                const px = cx + dx * birdPulse, py = cy + dy * birdPulse;
                const t = dotT(px, py);
                // 小鸟默认深色，hover 时提亮到品牌主色
                const c = cellColor(t, COLOR_BIRD);
                const edge = Math.min(px / W, (W - px) / W);
                const fade = Math.min(1, edge / 0.12);
                const r = BASE_R + 1.1 + (BASE_R * 0.7) * t;
                const o = (t > 0 ? 0.95 : 0.92) * fade;
                ctx.beginPath();
                ctx.arc(px, py, r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${o})`;
                ctx.fill();
            });
            rafId = requestAnimationFrame(draw);
        }

        dotsHost.addEventListener('mousemove', (e) => {
            const rect = dotsHost.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
            mouse.inside = true;
        });
        dotsHost.addEventListener('mouseleave', () => {
            mouse.inside = false;
            mouse.x = -9999; mouse.y = -9999;
        });

        resize();
        draw();
        window.addEventListener('resize', () => {
            resize();
        });
    }
});