/* enables the scroll-reveal styles */

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /*  Mobile menu (all pages) */
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        const setMenu = isOpen => {
            navLinks.classList.toggle('open', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.textContent = isOpen ? '✕' : '☰';
        };

        menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
        navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') setMenu(false);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenu(false);
        });
    }

    /*  Reveal sections while scrolling */
    const revealItems = document.querySelectorAll('.reveal');

    if (revealItems.length) {
        if (reduceMotion || !('IntersectionObserver' in window)) {
            revealItems.forEach(item => item.classList.add('is-visible'));
        } else {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                });
            }, { threshold: 0.15 });

            revealItems.forEach(item => revealObserver.observe(item));
        }
    }

    /*  Typing effect on the home page */
    const typed = document.getElementById('typed');

    if (typed && !reduceMotion) {
        const words = typed.dataset.words.split('|');
        let wordIndex = 0;
        let charIndex = words[0].length;
        let deleting = true;

        const tick = () => {
            const word = words[wordIndex];
            charIndex += deleting ? -1 : 1;
            typed.textContent = word.slice(0, charIndex);

            let delay = deleting ? 40 : 90;

            if (!deleting && charIndex === word.length) {
                deleting = true;
                delay = 1800;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = 300;
            }

            setTimeout(tick, delay);
        };

        setTimeout(tick, 1800);
    }

    /*  search + category filter */
    const filterBar = document.querySelector('.filter-bar');

    if (filterBar) {
        const buttons = filterBar.querySelectorAll('.filter-btn');
        const cards = document.querySelectorAll('.services-cards .card');
        const searchInput = document.getElementById('service-search');
        const counter = document.getElementById('filter-count');
        const emptyMessage = document.getElementById('empty-msg');
        let activeFilter = 'all';

        const applyFilters = () => {
            const query = searchInput.value.trim().toLowerCase();
            let visible = 0;

            cards.forEach(card => {
                const text = (card.querySelector('h3').textContent + ' ' + card.querySelector('p').textContent).toLowerCase();
                const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
                const show = matchesCategory && text.includes(query);

                card.classList.toggle('is-hidden', !show);
                if (show) visible++;
            });

            counter.textContent = 'Showing ' + visible + (visible === 1 ? ' service' : ' services');
            emptyMessage.hidden = visible !== 0;
        };

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                activeFilter = button.dataset.filter;

                buttons.forEach(other => {
                    const isActive = other === button;
                    other.classList.toggle('active', isActive);
                    other.setAttribute('aria-pressed', String(isActive));
                });

                applyFilters();
            });
        });

        searchInput.addEventListener('input', applyFilters);
    }

    /* 5 Services page: details dialog */
    const dialog = document.getElementById('service-dialog');
    const detailButtons = document.querySelectorAll('.card-btn');

    if (dialog && typeof dialog.showModal === 'function') {
        const dialogImage = document.getElementById('dialog-img');
        const dialogTitle = document.getElementById('dialog-title');
        const dialogText = document.getElementById('dialog-text');
        const dialogRequest = document.getElementById('dialog-request');

        detailButtons.forEach(button => {
            button.addEventListener('click', () => {
                const card = button.closest('.card');
                const image = card.querySelector('img');
                const title = card.querySelector('h3').textContent;

                dialogImage.src = image.getAttribute('src');
                dialogImage.alt = image.alt;
                dialogTitle.textContent = title;
                dialogText.textContent = card.querySelector('p').textContent;
                dialogRequest.href = 'contact.html?service=' + encodeURIComponent(title);
                dialog.showModal();
            });
        });

        dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());

        // a click on the dark area outside the box closes it
        dialog.addEventListener('click', event => {
            const box = dialog.getBoundingClientRect();
            const inside = event.clientX >= box.left && event.clientX <= box.right &&
                           event.clientY >= box.top && event.clientY <= box.bottom;
            if (!inside) dialog.close();
        });
    } else {
        detailButtons.forEach(button => button.remove());
    }

    /* 6 Contact form */
    const form = document.getElementById('contact-form');

    if (form) {
        const nameInput = form.elements.name;
        const emailInput = form.elements.email;
        const serviceSelect = form.elements.service;
        const messageInput = form.elements.message;
        const formMessage = form.querySelector('.form-msg');
        const charCount = document.getElementById('char-count');
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        // choose the service that was picked on the Services page
        const requested = new URLSearchParams(window.location.search).get('service');
        if (requested && Array.from(serviceSelect.options).some(option => option.value === requested)) {
            serviceSelect.value = requested;
        }

        const updateCount = () => {
            charCount.textContent = messageInput.value.length + ' / ' + messageInput.maxLength;
        };
        messageInput.addEventListener('input', updateCount);
        form.addEventListener('reset', () => setTimeout(updateCount, 0));
        updateCount();

        const setError = (input, text) => {
            const error = input.parentElement.querySelector('.field-error');
            if (error) error.textContent = text;
            input.classList.toggle('invalid', text !== '');
            return text === '';
        };

        const checkName = () => setError(
            nameInput,
            nameInput.value.trim().length < 3 ? 'Please enter at least 3 characters.' : ''
        );

        const checkEmail = () => setError(
            emailInput,
            !emailPattern.test(emailInput.value.trim()) ? 'Please enter a valid email like name@example.com.' : ''
        );

        const checkMessage = () => setError(
            messageInput,
            messageInput.value.trim().length < 10 ? 'Your message should be at least 10 characters.' : ''
        );

        nameInput.addEventListener('input', () => { if (nameInput.classList.contains('invalid')) checkName(); });
        emailInput.addEventListener('input', () => { if (emailInput.classList.contains('invalid')) checkEmail(); });
        messageInput.addEventListener('input', () => { if (messageInput.classList.contains('invalid')) checkMessage(); });

        form.addEventListener('submit', event => {
            event.preventDefault();

            const results = [checkName(), checkEmail(), checkMessage()];

            if (!results.every(Boolean)) {
                formMessage.textContent = 'Please fix the highlighted fields.';
                formMessage.className = 'form-msg error';
                return;
            }

            const firstName = nameInput.value.trim().split(' ')[0];
            const topic = serviceSelect.value ? ' about ' + serviceSelect.value : '';
            formMessage.textContent = 'Thank you, ' + firstName + '! Your message' + topic + ' has been sent.';
            formMessage.className = 'form-msg success';
            form.reset();
        });
    }

    /* 7 FAQ accordion */
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const answer = document.getElementById(question.getAttribute('aria-controls'));
            const isOpen = question.getAttribute('aria-expanded') === 'true';

            question.setAttribute('aria-expanded', String(!isOpen));
            answer.hidden = isOpen;
        });
    });

    /* Back to top button */
    const topButton = document.createElement('button');
    topButton.type = 'button';
    topButton.className = 'top-btn';
    topButton.textContent = '↑';
    topButton.setAttribute('aria-label', 'Back to top');
    topButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    document.body.appendChild(topButton);

    window.addEventListener('scroll', () => {
        topButton.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
});