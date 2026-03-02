(() => {
    const header = document.querySelector('.site-header');
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    const getScrollOffset = () => (header ? header.offsetHeight + 10 : 0);

    const closeMenu = () => {
        if (!nav.classList.contains('is-open')) return;
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
    };

    const openMenu = () => {
        nav.classList.add('is-open');
        menuToggle.setAttribute('aria-expanded', 'true');
    };

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            if (nav.classList.contains('is-open')) closeMenu();
            else openMenu();
        });
    }

    // Close on ESC (nice UX)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });

    anchorLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const hash = link.getAttribute('href');
            if (!hash || hash === '#') return;

            const target = document.querySelector(hash);
            if (!target) return;

            event.preventDefault();
            const y = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
            window.scrollTo({ top: y, behavior: 'smooth' });
            closeMenu();
        });
    });

    // Reveal on scroll
    const revealItems = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in-view');
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.14 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));

    // Counter
    const countElement = document.querySelector('[data-count]');
    if (countElement) {
        const targetCount = Number(countElement.dataset.count || '0');
        const durationMs = 1100;

        const animateCount = () => {
            const startTime = performance.now();

            const tick = (now) => {
                const progress = Math.min((now - startTime) / durationMs, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const value = Math.round(eased * targetCount);
                countElement.textContent = String(value);

                if (progress < 1) requestAnimationFrame(tick);
            };

            requestAnimationFrame(tick);
        };

        const countObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    animateCount();
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.6 }
        );

        countObserver.observe(countElement);
    }

    // Testimonials slider
    const slides = Array.from(document.querySelectorAll('.testimonial'));
    const dots = Array.from(document.querySelectorAll('.dot'));
    const prevButton = document.querySelector('[data-slide="prev"]');
    const nextButton = document.querySelector('[data-slide="next"]');
    const sliderShell = document.querySelector('.testimonial-shell');

    let activeIndex = 0;
    let autoplayId = null;

    const showSlide = (index) => {
        if (!slides.length) return;

        activeIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, idx) => {
            const isActive = idx === activeIndex;
            slide.classList.toggle('is-active', isActive);
            slide.setAttribute('aria-hidden', String(!isActive));
        });

        dots.forEach((dot, idx) => {
            dot.classList.toggle('is-active', idx === activeIndex);
        });
    };

    const stopAutoplay = () => {
        if (!autoplayId) return;
        clearInterval(autoplayId);
        autoplayId = null;
    };

    const startAutoplay = () => {
        stopAutoplay();
        autoplayId = setInterval(() => showSlide(activeIndex + 1), 6500);
    };

    if (slides.length) {
        showSlide(0);
        startAutoplay();

        if (prevButton) {
            prevButton.addEventListener('click', () => {
                showSlide(activeIndex - 1);
                startAutoplay();
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', () => {
                showSlide(activeIndex + 1);
                startAutoplay();
            });
        }

        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const idx = Number(dot.dataset.index || '0');
                showSlide(idx);
                startAutoplay();
            });
        });

        if (sliderShell) {
            sliderShell.addEventListener('mouseenter', stopAutoplay);
            sliderShell.addEventListener('mouseleave', startAutoplay);
        }
    }

    // Contact form
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const messageInput = document.getElementById('message');
    const nameError = document.getElementById('name-error');
    const phoneError = document.getElementById('phone-error');
    const messageError = document.getElementById('message-error');

    const draftKey = 'cleanpro_contact_draft';

    const setError = (element, text) => { element.textContent = text; };
    const clearErrors = () => {
        setError(nameError, '');
        setError(phoneError, '');
        setError(messageError, '');
    };

    const formatPhone = (value) => {
        const digits = value.replace(/\D/g, '').slice(0, 10);
        const p1 = digits.slice(0, 3);
        const p2 = digits.slice(3, 6);
        const p3 = digits.slice(6, 10);

        if (!p1) return '';
        if (!p2) return `(${p1}`;
        if (!p3) return `(${p1}) ${p2}`;
        return `(${p1}) ${p2}-${p3}`;
    };

    const saveDraft = () => {
        const payload = {
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            message: messageInput.value.trim()
        };
        localStorage.setItem(draftKey, JSON.stringify(payload));
    };

    const loadDraft = () => {
        try {
            const raw = localStorage.getItem(draftKey);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            nameInput.value = parsed.name || '';
            phoneInput.value = parsed.phone || '';
            messageInput.value = parsed.message || '';
        } catch {
            localStorage.removeItem(draftKey);
        }
    };

    const validateForm = () => {
        clearErrors();
        let valid = true;

        const nameValue = nameInput.value.trim();
        const phoneDigits = phoneInput.value.replace(/\D/g, '');
        const messageValue = messageInput.value.trim();

        if (nameValue.length < 2) {
            setError(nameError, 'Please enter at least 2 characters.');
            valid = false;
        }

        if (phoneDigits.length < 10) {
            setError(phoneError, 'Please enter a valid phone number.');
            valid = false;
        }

        if (messageValue.length < 8) {
            setError(messageError, 'Please provide a short request message.');
            valid = false;
        }

        return valid;
    };

    if (phoneInput) {
        phoneInput.addEventListener('input', () => {
            phoneInput.value = formatPhone(phoneInput.value);
            saveDraft();
        });
    }

    [nameInput, messageInput].forEach((field) => {
        field.addEventListener('input', saveDraft);
    });

    loadDraft();

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            if (!validateForm()) {
                status.textContent = 'Please check the highlighted fields.';
                status.classList.remove('is-success');
                return;
            }

            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
            status.textContent = 'Submitting your request...';
            status.classList.remove('is-success');

            setTimeout(() => {
                form.reset();
                clearErrors();
                localStorage.removeItem(draftKey);
                status.textContent = 'Thank you. Your request has been sent.';
                status.classList.add('is-success');
                submitButton.disabled = false;
                submitButton.textContent = 'Request Cleaning';
            }, 800);
        });
    }

    // Close menu on outside click
    document.addEventListener('click', (event) => {
        if (!nav.classList.contains('is-open')) return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (!target.closest('.nav') && !target.closest('.menu-toggle')) closeMenu();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1020) closeMenu();
    });
})();