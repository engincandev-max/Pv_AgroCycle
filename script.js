document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Header
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once animation has triggered
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-up, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));

    // 3. Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            
            // Allow default for empty or standalone '#'
            if (targetId === '#' || targetId === '') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                const headerHeight = header.offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 4. Basic Mobile Menu Toggle implementation
    const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    // Simplistic mobile menu behaviour for demonstration
    mobileMenuBtn.addEventListener('click', () => {
        if (navLinks.style.display === 'flex') {
            navLinks.style.display = 'none';
        } else {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = '#ffffff';
            navLinks.style.padding = '1rem 2rem';
            navLinks.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
            
            // Adjust text color for dropdown links
            const links = navLinks.querySelectorAll('a');
            links.forEach(link => link.style.color = '#1e293b');
        }
    });

    // 5. News Slider Navigation
    const newsSlider = document.getElementById('news-slider');
    const prevBtn = document.getElementById('news-prev-btn');
    const nextBtn = document.getElementById('news-next-btn');
    const dots = document.querySelectorAll('#news-slider-dots .dot');

    if (newsSlider && prevBtn && nextBtn) {
        const getScrollAmount = () => {
            const firstCard = newsSlider.querySelector('.news-card');
            return firstCard ? firstCard.offsetWidth + 24 : 374; // card width + gap (24px = 1.5rem)
        };

        prevBtn.addEventListener('click', () => {
            newsSlider.scrollBy({
                left: -getScrollAmount(),
                behavior: 'smooth'
            });
        });

        nextBtn.addEventListener('click', () => {
            newsSlider.scrollBy({
                left: getScrollAmount(),
                behavior: 'smooth'
            });
        });

        // Update active dot on scroll
        newsSlider.addEventListener('scroll', () => {
            const scrollLeft = newsSlider.scrollLeft;
            const cardWidth = getScrollAmount();
            const activeIndex = Math.round(scrollLeft / cardWidth);

            dots.forEach((dot, index) => {
                if (index === activeIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        });

        // Add click events to dots
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                const cardWidth = getScrollAmount();
                newsSlider.scrollTo({
                    left: index * cardWidth,
                    behavior: 'smooth'
                });
            });
        });
    }

    // 6. COP31 Article Modal & Image Lightbox
    const articleModal = document.getElementById('cop31-article-modal');
    const articleTriggers = document.querySelectorAll('.cop31-article-trigger');
    const articleClose = document.getElementById('cop31-modal-close');

    const galleryItems = Array.from(document.querySelectorAll('[data-lightbox]'))
        .sort((a, b) => Number(a.dataset.order || 0) - Number(b.dataset.order || 0));
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    const updateBodyScrollLock = () => {
        const anyOpen = (articleModal && articleModal.classList.contains('active')) ||
            (lightboxModal && lightboxModal.classList.contains('active'));
        document.body.style.overflow = anyOpen ? 'hidden' : '';
    };

    if (articleModal && articleClose) {
        const openArticleModal = (e) => {
            e.preventDefault();
            articleModal.classList.add('active');
            articleModal.setAttribute('aria-hidden', 'false');
            updateBodyScrollLock();
        };

        const closeArticleModal = () => {
            articleModal.classList.remove('active');
            articleModal.setAttribute('aria-hidden', 'true');
            updateBodyScrollLock();
        };

        articleTriggers.forEach(trigger => {
            trigger.addEventListener('click', openArticleModal);
        });

        articleClose.addEventListener('click', closeArticleModal);
        articleModal.addEventListener('click', (e) => {
            if (e.target === articleModal) closeArticleModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && articleModal.classList.contains('active') &&
                (!lightboxModal || !lightboxModal.classList.contains('active'))) {
                closeArticleModal();
            }
        });
    }

    if (galleryItems.length > 0 && lightboxModal) {
        let currentIndex = 0;

        const showImage = (index) => {
            currentIndex = (index + galleryItems.length) % galleryItems.length;
            const item = galleryItems[currentIndex];
            const src = item.getAttribute('data-lightbox');
            const caption = item.getAttribute('data-caption') || '';

            lightboxImg.src = src;
            lightboxImg.alt = caption;
            lightboxCaption.textContent = caption;
        };

        const openLightbox = (index) => {
            showImage(index);
            lightboxModal.classList.add('active');
            lightboxModal.setAttribute('aria-hidden', 'false');
            updateBodyScrollLock();
        };

        const closeLightbox = () => {
            lightboxModal.classList.remove('active');
            lightboxModal.setAttribute('aria-hidden', 'true');
            updateBodyScrollLock();
        };

        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => openLightbox(index));
        });

        document.querySelectorAll('[data-lightbox-index]').forEach(thumb => {
            thumb.addEventListener('click', () => {
                openLightbox(Number(thumb.getAttribute('data-lightbox-index') || 0));
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            showImage(currentIndex - 1);
        });
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            showImage(currentIndex + 1);
        });

        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!lightboxModal.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
            if (e.key === 'ArrowRight') showImage(currentIndex + 1);
        });
    }
});
