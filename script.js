/* =====================================================
           PORTFÓLIO — RENNAN OLIVEIRA
           Interatividade e animações
           ===================================================== */

        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var finePointer = window.matchMedia('(pointer: fine)').matches;

        /* ---- Cursor customizado ---- */
        (function initCursor() {
            if (!finePointer) return;
            var cursor = document.getElementById('cursor');
            var follower = document.getElementById('cursorFollower');
            var mouseX = -100, mouseY = -100;
            var followerX = -100, followerY = -100;

            document.addEventListener('mousemove', function (e) {
                mouseX = e.clientX;
                mouseY = e.clientY;
                cursor.style.left = mouseX + 'px';
                cursor.style.top = mouseY + 'px';
            });

            (function animateFollower() {
                followerX += (mouseX - followerX) * 0.12;
                followerY += (mouseY - followerY) * 0.12;
                follower.style.left = followerX + 'px';
                follower.style.top = followerY + 'px';
                requestAnimationFrame(animateFollower);
            })();

            document.querySelectorAll('a, button, .skill-tile, .project-card').forEach(function (el) {
                el.addEventListener('mouseenter', function () {
                    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
                    cursor.style.background = 'transparent';
                    cursor.style.border = '1.5px solid var(--accent)';
                });
                el.addEventListener('mouseleave', function () {
                    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
                    cursor.style.background = 'var(--accent)';
                    cursor.style.border = 'none';
                });
            });
        })();

        /* ---- Navbar scroll ---- */
        var navbar = document.getElementById('navbar');
        window.addEventListener('scroll', function () {
            navbar.classList.toggle('scrolled', window.scrollY > 60);
        }, { passive: true });

        /* ---- Hamburguer mobile ---- */
        var navToggle = document.getElementById('navToggle');
        var navLinks = document.getElementById('navLinks');

        navToggle.addEventListener('click', function () {
            var open = navLinks.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        document.querySelectorAll('.nav-link').forEach(function (link) {
            link.addEventListener('click', function () {
                navLinks.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });

        /* ---- Ano no footer ---- */
        document.getElementById('year').textContent = new Date().getFullYear();

        /* =====================================================
           CANVAS — MESH ANIMADO
           ===================================================== */
        (function initCanvas() {
            var canvas = document.getElementById('heroCanvas');
            if (!canvas) return;
            var ctx = canvas.getContext('2d');
            var W = 0, H = 0, points = [], rafId = null, running = false;
            var mouse = { x: -9999, y: -9999 };
            var LINK_DIST = 130;

            function resize() {
                var rect = canvas.getBoundingClientRect();
                var dpr = Math.min(window.devicePixelRatio || 1, 2);
                W = rect.width;
                H = rect.height;
                canvas.width = W * dpr;
                canvas.height = H * dpr;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                var count = W < 640 ? 40 : 80;
                points = [];
                for (var i = 0; i < count; i++) {
                    points.push({
                        x: Math.random() * W,
                        y: Math.random() * H,
                        vx: (Math.random() - 0.5) * 0.4,
                        vy: (Math.random() - 0.5) * 0.4
                    });
                }
            }

            function draw() {
                ctx.clearRect(0, 0, W, H);
                var i, j, p, q, dx, dy, dist;

                for (i = 0; i < points.length; i++) {
                    p = points[i];
                    p.x += p.vx;
                    p.y += p.vy;
                    if (p.x < 0 || p.x > W) p.vx *= -1;
                    if (p.y < 0 || p.y > H) p.vy *= -1;
                }

                for (i = 0; i < points.length; i++) {
                    for (j = i + 1; j < points.length; j++) {
                        p = points[i]; q = points[j];
                        dx = p.x - q.x; dy = p.y - q.y;
                        dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < LINK_DIST) {
                            ctx.strokeStyle = 'rgba(191,122,254,' + (0.22 * (1 - dist / LINK_DIST)).toFixed(3) + ')';
                            ctx.lineWidth = 1;
                            ctx.beginPath();
                            ctx.moveTo(p.x, p.y);
                            ctx.lineTo(q.x, q.y);
                            ctx.stroke();
                        }
                    }
                    p = points[i];
                    dx = p.x - mouse.x; dy = p.y - mouse.y;
                    dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 180) {
                        ctx.strokeStyle = 'rgba(124,58,237,' + (0.45 * (1 - dist / 180)).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.stroke();
                    }
                    ctx.fillStyle = 'rgba(191,122,254,0.7)';
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            function loop() {
                draw();
                rafId = requestAnimationFrame(loop);
            }

            function start() {
                if (running || reducedMotion) return;
                running = true;
                loop();
            }

            function stop() {
                running = false;
                if (rafId) cancelAnimationFrame(rafId);
            }

            canvas.closest('section').addEventListener('mousemove', function (e) {
                var rect = canvas.getBoundingClientRect();
                mouse.x = e.clientX - rect.left;
                mouse.y = e.clientY - rect.top;
            });
            canvas.closest('section').addEventListener('mouseleave', function () {
                mouse.x = -9999; mouse.y = -9999;
            });

            window.addEventListener('resize', function () {
                resize();
                if (reducedMotion) draw();
            });

            resize();
            if (reducedMotion) {
                draw();
            } else if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (entries) {
                    if (entries[0].isIntersecting) start(); else stop();
                }).observe(canvas);
            } else {
                start();
            }
        })();

        /* =====================================================
           SCROLL REVEAL + CONTADORES
           ===================================================== */
        (function initScrollReveal() {
            var targets = document.querySelectorAll(
                '.section-header, .skill-tile, .project-card, .contato-grid, .sobre-stats .stat'
            );

            function animateCounter(el) {
                var target = parseInt(el.getAttribute('data-target'), 10);
                if (isNaN(target)) return;
                if (reducedMotion) { el.textContent = target; return; }
                var duration = 1200, startTime = null;
                function step(ts) {
                    if (!startTime) startTime = ts;
                    var progress = Math.min((ts - startTime) / duration, 1);
                    el.textContent = Math.round(target * progress);
                    if (progress < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            }

            if (!('IntersectionObserver' in window)) {
                document.querySelectorAll('.stat-num').forEach(animateCounter);
                return;
            }

            targets.forEach(function (el) { el.classList.add('reveal'); });

            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (e.isIntersecting) {
                        e.target.classList.add('visible');
                        e.target.querySelectorAll('.stat-num').forEach(animateCounter);
                        if (e.target.classList.contains('stat')) {
                            e.target.querySelectorAll('.stat-num').forEach(animateCounter);
                        }
                        observer.unobserve(e.target);
                    }
                });
            }, { threshold: 0.12 });

            targets.forEach(function (el) { observer.observe(el); });
        })();

        /* =====================================================
           CONTATO — abre o e-mail do visitante já preenchido
           ===================================================== */
        (function initContact() {
            var form = document.getElementById('contactForm');
            var sysNotif = document.getElementById('sysNotification');
            var sysIcon = document.getElementById('sysIcon');
            var sysTitle = document.getElementById('sysTitle');
            var sysSub = document.getElementById('sysSub');
            var hideTimer = null;

            function notify(icon, title, sub) {
                sysIcon.textContent = icon;
                sysTitle.textContent = title;
                sysSub.textContent = sub;
                sysNotif.classList.add('show');
                clearTimeout(hideTimer);
                hideTimer = setTimeout(function () {
                    sysNotif.classList.remove('show');
                }, 4000);
            }

            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var nome = document.getElementById('nome').value.trim();
                var email = document.getElementById('email').value.trim();
                var mensagem = document.getElementById('mensagem').value.trim();

                if (!nome || !email || !mensagem || email.indexOf('@') === -1) {
                    notify('!', 'Falta preencher algum campo.', 'Confira nome, e-mail e mensagem.');
                    return;
                }

                var subject = encodeURIComponent('Contato pelo portfólio — ' + nome);
                var body = encodeURIComponent(mensagem + '\n\n— ' + nome + ' (' + email + ')');
                notify('✓', 'Abrindo seu e-mail…', 'A mensagem vai para rennanpenga@gmail.com.');
                window.location.href = 'mailto:rennanpenga@gmail.com?subject=' + subject + '&body=' + body;
            });
        })();

        /* =====================================================
           PROJETOS — destaques x todos (vista tipo página)
           ===================================================== */
        (function initProjectsView() {
            var showAllBtn = document.getElementById('showAllProjects');
            var backBtn = document.getElementById('projectsBack');
            var label = document.getElementById('projectsLabel');
            var title = document.getElementById('projectsTitle');
            var sub = document.getElementById('projectsSub');
            var savedScroll = 0;

            function setAllProjects(show) {
                if (show) savedScroll = window.scrollY;
                document.body.classList.toggle('show-all-projects', show);
                showAllBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
                label.textContent = show ? '// todos os projetos' : '// projetos em destaque';
                title.textContent = show ? 'Todos os Projetos' : 'Projetos em Destaque';
                sub.textContent = show
                    ? 'Todos os projetos, dos mais importantes aos estudos e exercícios.'
                    : 'Os projetos mais importantes primeiro.';
                if (show) {
                    document.querySelectorAll('.project-card.is-extra').forEach(function (card) {
                        card.classList.add('visible');
                    });
                    window.scrollTo(0, 0);
                } else {
                    window.scrollTo(0, savedScroll);
                }
            }

            showAllBtn.addEventListener('click', function () { setAllProjects(true); });
            backBtn.addEventListener('click', function () { setAllProjects(false); });

            /* Links de navegação saem da vista de todos antes de rolar */
            document.querySelectorAll('a[href^="#"]').forEach(function (link) {
                link.addEventListener('click', function () {
                    if (document.body.classList.contains('show-all-projects')) {
                        document.body.classList.remove('show-all-projects');
                        showAllBtn.setAttribute('aria-expanded', 'false');
                        label.textContent = '// projetos em destaque';
                        title.textContent = 'Projetos em Destaque';
                        sub.textContent = 'Os projetos mais importantes primeiro.';
                    }
                });
            });
        })();

        /* =====================================================
           SMOOTH SCROLL
           ===================================================== */
        document.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                var target = document.querySelector(link.getAttribute('href'));
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
            });
        });
