/* ============================================
   MAIN.JS — Shared JavaScript
   ============================================
   
   Currently includes:
   - Mobile navigation menu toggle
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  var navToggle = document.querySelector('.navbar-toggle');
  var navLinks = document.querySelector('.navbar-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('is-open');
      var isOpen = navLinks.classList.contains('is-open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.querySelectorAll('a:not(.nav-dropdown-toggle)').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Mobile dropdown toggle
  document.querySelectorAll('.nav-dropdown-toggle').forEach(function (toggle) {
    toggle.addEventListener('click', function (e) {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        toggle.closest('.nav-dropdown').classList.toggle('is-open');
      }
    });
  });

  // ============================================
  // IMAGE CAROUSEL
  // ============================================
  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var slides = carousel.querySelectorAll('.carousel-slide');
    var dots = carousel.querySelectorAll('.carousel-dot');
    var prevBtn = carousel.querySelector('.carousel-btn.prev');
    var nextBtn = carousel.querySelector('.carousel-btn.next');
    var countEl = carousel.querySelector('.image-count span');
    var total = slides.length;
    var current = 0;

    function goTo(index) {
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;
      current = index;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
      if (countEl) countEl.textContent = (current + 1) + ' / ' + total;
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); });
    });

    // Swipe support
    var startX = 0;
    carousel.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; });
    carousel.addEventListener('touchend', function (e) {
      var diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? goTo(current + 1) : goTo(current - 1);
      }
    });
  });

  // ============================================
  // VIDEO PLAY (Click-to-load YouTube)
  // ============================================
  var videoPlaceholder = document.getElementById('videoPlaceholder');
  if (videoPlaceholder) {
    videoPlaceholder.addEventListener('click', function () {
      var embed = document.getElementById('videoEmbed');
      var iframe = embed.querySelector('iframe');
      if (iframe.dataset.src) {
        iframe.src = iframe.dataset.src;
      }
      videoPlaceholder.style.display = 'none';
      embed.style.display = 'block';
    });
  }

  // ============================================
  // STAT COUNT-UP ANIMATION
  // ============================================
  var statsSection = document.querySelector('.stats-bar');
  if (statsSection) {
    var statNumbers = statsSection.querySelectorAll('.stat-number[data-count]');
    var hasAnimated = false;

    function easeOutQuad(t) {
      return t * (2 - t);
    }

    function animateCount(el) {
      var target = parseInt(el.dataset.count, 10);
      var prefix = el.dataset.prefix || '';
      var suffix = el.dataset.suffix || '';
      var duration = 2000;
      var start = null;

      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var easedProgress = easeOutQuad(progress);
        var current = Math.floor(easedProgress * target);
        el.textContent = prefix + current.toLocaleString('en-US') + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = prefix + target.toLocaleString('en-US') + suffix;
        }
      }

      requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          statNumbers.forEach(function (el) {
            animateCount(el);
          });
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
  }

  // ============================================
  // FADE-UP SCROLL ANIMATIONS
  // ============================================
  var animateContainers = document.querySelectorAll('[data-animate]');
  if (animateContainers.length) {
    var fadeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.fade-up').forEach(function (el) {
            el.classList.add('is-visible');
          });
          if (entry.target.classList.contains('slide-in-left')) {
            entry.target.classList.add('is-visible');
          }
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    animateContainers.forEach(function (container) {
      fadeObserver.observe(container);
    });
  }

  // ============================================
  // BROTHERS SECTION STAGGER ANIMATION
  // ============================================
  var brothersSection = document.getElementById('brothersSection');
  if (brothersSection) {
    var brothersObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.stagger-card, .stagger-cta').forEach(function (el) {
            el.classList.add('is-visible');
          });
          brothersObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    brothersObserver.observe(brothersSection);
  }

  // ============================================
  // SELL PAGE — SCROLL ANIMATIONS
  // ============================================
  var sellSections = document.querySelectorAll('#sellStatsSection, #sellComparisonSection');
  if (sellSections.length) {
    var sellObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.sell-stat-block, .sell-compare-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          sellObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    sellSections.forEach(function (s) { sellObserver.observe(s); });
  }

  // Individual timeline item observer (each triggers on its own)
  var sellTimelineItems = document.querySelectorAll('.sell-timeline-item');
  if (sellTimelineItems.length) {
    var timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    sellTimelineItems.forEach(function (item) { timelineObserver.observe(item); });
  }

  // ============================================
  // INVESTORS PAGE — SCROLL ANIMATIONS
  // ============================================
  var investorSections = document.querySelectorAll('#typesSection, #ptSection, #dpSection, #sellDpSection');
  if (investorSections.length) {
    var investObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.type-card, .pt-strip, .dp-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          investObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    investorSections.forEach(function (s) { investObserver.observe(s); });
  }

  // Diamond timeline — individual item observer
  var dtItems = document.querySelectorAll('.dt-item');
  if (dtItems.length) {
    var dtObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          dtObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    dtItems.forEach(function (item) { dtObserver.observe(item); });
  }

  // ============================================
  // CONTACT PAGE — MULTI-STEP FORM
  // ============================================
  var cardForm = document.querySelector('.card-form');
  if (cardForm) {
    var formCurrent = 1;
    var formTotal = 3;
    var progressBar = document.getElementById('progressBar');
    var stepNumEl = document.getElementById('stepNum');
    var formSteps = cardForm.querySelectorAll('.form-step');

    function updateFormProgress() {
      if (progressBar) progressBar.style.width = (formCurrent / formTotal * 100) + '%';
      if (stepNumEl) stepNumEl.textContent = formCurrent;
    }

    function showFormStep(step) {
      formSteps.forEach(function (s) { s.classList.remove('active'); });
      var target = cardForm.querySelector('.form-step[data-step="' + step + '"]');
      if (target) target.classList.add('active');
    }

    cardForm.querySelectorAll('.btn-next').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (formCurrent >= formTotal) return;
        formCurrent++;
        showFormStep(formCurrent);
        updateFormProgress();
      });
    });

    cardForm.querySelectorAll('.btn-back').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (formCurrent <= 1) return;
        formCurrent--;
        showFormStep(formCurrent);
        updateFormProgress();
      });
    });

    var submitBtn = cardForm.querySelector('.btn-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', async function () {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        try {
          var res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_key: '07111ae6-8004-4794-bdf6-f0acbe5c69a7',
              subject: 'New Contact Lead - Jamil Realty',
              firstName: document.querySelector('.cf-first').value,
              lastName: document.querySelector('.cf-last').value,
              email: document.querySelector('.cf-email').value,
              phone: document.querySelector('.cf-phone').value,
              interest: document.querySelector('.cf-interest').value,
              message: document.querySelector('.cf-message').value
            })
          });
          var data = await res.json();
          if (data.success) {
            formSteps.forEach(function (s) { s.classList.remove('active'); });
            var successEl = document.querySelector('.cf-success');
            successEl.style.display = 'block';
            successEl.classList.add('active');
            if (progressBar) progressBar.style.width = '100%';
            if (stepNumEl) stepNumEl.textContent = '3';
          } else {
            alert('Something went wrong. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Send Message <svg class="btn-icon-sm" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
          }
        } catch (err) {
          alert('Something went wrong. Please try again.');
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Send Message <svg class="btn-icon-sm" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
        }
      });
    }
  }

  // ============================================
  // VALUATION PAGE — FAQ ACCORDION
  // ============================================
  var faqQuestions = document.querySelectorAll('.faq-question');
  if (faqQuestions.length) {
    faqQuestions.forEach(function (question) {
      question.addEventListener('click', function () {
        var item = question.parentElement;
        var wasOpen = item.classList.contains('open');
        // Close all items first
        document.querySelectorAll('.faq-item').forEach(function (i) {
          i.classList.remove('open');
        });
        // Open clicked item if it wasn't already open
        if (!wasOpen) {
          item.classList.add('open');
        }
      });
    });
  }

  // ============================================
  // VALUATION PAGE — SCROLL ANIMATIONS
  // ============================================
  var valSections = document.querySelectorAll('#valCompSection, #valAuditSection, #valIntelSection');
  if (valSections.length) {
    var valObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.comp-card, .audit-card, .intel-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          valObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    valSections.forEach(function (s) { valObserver.observe(s); });
  }

  // ============================================
  // SELL PAGE — TESTIMONIAL CAROUSEL
  // ============================================
  var sellCarousel = document.getElementById('sellTestimonialCarousel');
  if (sellCarousel) {
    var sellSlides = sellCarousel.querySelectorAll('.sell-testimonial-slide');
    var sellCounter = sellCarousel.querySelector('.sell-carousel-current');
    var sellCurrent = 0;

    function sellGoToSlide(i) {
      if (i < 0) i = sellSlides.length - 1;
      if (i >= sellSlides.length) i = 0;
      sellSlides[sellCurrent].classList.remove('active');
      sellCurrent = i;
      sellSlides[sellCurrent].classList.add('active');
      if (sellCounter) sellCounter.textContent = String(sellCurrent + 1).padStart(2, '0');
    }

    var sellPrev = document.getElementById('sellPrevBtn');
    var sellNext = document.getElementById('sellNextBtn');
    if (sellPrev) sellPrev.addEventListener('click', function () { sellGoToSlide(sellCurrent - 1); });
    if (sellNext) sellNext.addEventListener('click', function () { sellGoToSlide(sellCurrent + 1); });

    // Swipe support for testimonials
    var sellStartX = 0;
    sellCarousel.addEventListener('touchstart', function (e) { sellStartX = e.touches[0].clientX; });
    sellCarousel.addEventListener('touchend', function (e) {
      var diff = sellStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? sellGoToSlide(sellCurrent + 1) : sellGoToSlide(sellCurrent - 1);
      }
    });
  }

  // ============================================
  // LUXURY PAGE — TESTIMONIAL CAROUSEL
  // ============================================
  var luxCarousel = document.getElementById('luxTestimonialCarousel');
  if (luxCarousel) {
    var luxSlides = luxCarousel.querySelectorAll('.lux-testimonial-slide');
    var luxCounter = document.getElementById('luxTestCurrent');
    var luxCurrent = 0;

    function luxGoToSlide(i) {
      if (i < 0) i = luxSlides.length - 1;
      if (i >= luxSlides.length) i = 0;
      luxSlides[luxCurrent].classList.remove('active');
      luxCurrent = i;
      luxSlides[luxCurrent].classList.add('active');
      if (luxCounter) luxCounter.textContent = String(luxCurrent + 1).padStart(2, '0');
    }

    var luxPrev = document.getElementById('luxTestPrev');
    var luxNext = document.getElementById('luxTestNext');
    if (luxPrev) luxPrev.addEventListener('click', function () { luxGoToSlide(luxCurrent - 1); });
    if (luxNext) luxNext.addEventListener('click', function () { luxGoToSlide(luxCurrent + 1); });

    // Swipe support
    var luxStartX = 0;
    luxCarousel.addEventListener('touchstart', function (e) { luxStartX = e.touches[0].clientX; });
    luxCarousel.addEventListener('touchend', function (e) {
      var diff = luxStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        diff > 0 ? luxGoToSlide(luxCurrent + 1) : luxGoToSlide(luxCurrent - 1);
      }
    });
  }

  // ============================================
  // LUXURY PAGE — SCROLL ANIMATIONS
  // ============================================
  var luxSections = document.querySelectorAll('#luxUltraSection, #luxConciergeSection, #luxBaSection');
  if (luxSections.length) {
    var luxObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.ultra-card, .concierge-card, .ba-case').forEach(function (el) {
            el.classList.add('is-visible');
          });
          luxObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    luxSections.forEach(function (s) { luxObserver.observe(s); });
  }

  // ============================================
  // CASH OFFERS PAGE — FAQ ACCORDION
  // ============================================
  var cashFaqQuestions = document.querySelectorAll('.cash-faq-question');
  if (cashFaqQuestions.length) {
    cashFaqQuestions.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = this.closest('.cash-faq-item');
        var isOpen = item.classList.contains('is-open');
        document.querySelectorAll('.cash-faq-item.is-open').forEach(function (o) {
          o.classList.remove('is-open');
        });
        if (!isOpen) item.classList.add('is-open');
      });
    });
  }

  // ============================================
  // CASH OFFERS PAGE — SCROLL ANIMATIONS
  // ============================================
  var cashSections = document.querySelectorAll('#cashCapitalSection, #cashSituationsSection, #cashStepsSection');
  if (cashSections.length) {
    var cashObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.cash-capital-card, .cash-situation-card, .cash-step-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          cashObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    cashSections.forEach(function (s) { cashObserver.observe(s); });
  }

  // ============================================
  // CASH OFFERS PAGE — TABLE COLUMN HOVER
  // ============================================
  var cashTable = document.querySelector('.cash-table');
  if (cashTable) {
    var allCells = cashTable.querySelectorAll('th, td');

    function clearColumnHover() {
      allCells.forEach(function (c) {
        c.classList.remove('cash-col-gold-hover', 'cash-col-red-hover');
      });
    }

    function highlightColumn(colIndex) {
      var rows = cashTable.querySelectorAll('tr');
      var hoverClass = colIndex === 3 ? 'cash-col-gold-hover' : 'cash-col-red-hover';
      rows.forEach(function (row) {
        var cells = row.querySelectorAll('th, td');
        if (cells[colIndex]) {
          cells[colIndex].classList.add(hoverClass);
        }
      });
    }

    allCells.forEach(function (cell) {
      cell.addEventListener('mouseenter', function () {
        var row = cell.parentElement;
        var cells = row.querySelectorAll('th, td');
        var colIndex = -1;
        for (var i = 0; i < cells.length; i++) {
          if (cells[i] === cell) { colIndex = i; break; }
        }
        clearColumnHover();
        if (colIndex >= 1) highlightColumn(colIndex);
      });
    });

    cashTable.addEventListener('mouseleave', clearColumnHover);
  }

  // ============================================
  // FLEXIBLE COMMISSIONS PAGE — FAQ ACCORDION
  // ============================================
  var fcFaqQuestions = document.querySelectorAll('.fc-faq-question');
  if (fcFaqQuestions.length) {
    fcFaqQuestions.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = this.closest('.fc-faq-item');
        var isOpen = item.classList.contains('is-open');
        document.querySelectorAll('.fc-faq-item.is-open').forEach(function (o) {
          o.classList.remove('is-open');
        });
        if (!isOpen) item.classList.add('is-open');
      });
    });
  }

  // ============================================
  // FLEXIBLE COMMISSIONS PAGE — SCROLL ANIMATIONS
  // ============================================
  var fcSections = document.querySelectorAll('#fcTiersSection, #fcFoundationSection, #fcStatsSection, #fcAreasSection');
  if (fcSections.length) {
    var fcObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.fc-tier-card, .fc-foundation-card, .fc-stat-card, .fc-area-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          fcObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    fcSections.forEach(function (s) { fcObserver.observe(s); });
  }

  // ============================================
  // INVESTMENT PROPERTIES PAGE — SCROLL ANIMATIONS
  // (data-animate and data-animate-stagger observer)
  // ============================================
  var invAnimEls = document.querySelectorAll('.inv-thesis [data-animate], [data-animate-stagger]');
  if (invAnimEls.length) {
    var invObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          invObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    invAnimEls.forEach(function (el) { invObserver.observe(el); });
  }

  // ============================================
  // ABOUT PAGE — SCROLL ANIMATIONS & STAT COUNT-UP
  // ============================================
  var aboutAnimEls = document.querySelectorAll('.story-image[data-animate]');
  if (aboutAnimEls.length) {
    var aboutObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          aboutObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    aboutAnimEls.forEach(function (el) { aboutObserver.observe(el); });
  }

  // About stats count-up
  var aboutStatsSection = document.querySelector('.about-stats');
  if (aboutStatsSection) {
    var aboutStatNumbers = aboutStatsSection.querySelectorAll('.about-stat-number[data-count]');
    var aboutStatsAnimated = false;

    function aboutEaseOut(t) { return t * (2 - t); }

    function aboutAnimateCount(el) {
      var target = parseInt(el.dataset.count, 10);
      var prefix = el.dataset.prefix || '';
      var suffix = el.dataset.suffix || '';
      var duration = 2000;
      var start = null;

      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var current = Math.floor(aboutEaseOut(progress) * target);
        el.textContent = prefix + current.toLocaleString('en-US') + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = prefix + target.toLocaleString('en-US') + suffix;
        }
      }

      requestAnimationFrame(step);
    }

    var aboutStatsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !aboutStatsAnimated) {
          aboutStatsAnimated = true;
          aboutStatNumbers.forEach(function (el) {
            aboutAnimateCount(el);
          });
        }
      });
    }, { threshold: 0.12 });

    aboutStatsObserver.observe(aboutStatsSection);
  }

  // ============================================
  // SAAD PAGE — SCROLL ANIMATIONS
  // ============================================
  var sdAnimEls = document.querySelectorAll('.sd-about [data-animate], .sd-academy [data-animate]');
  if (sdAnimEls.length) {
    var sdObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          sdObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    sdAnimEls.forEach(function (el) { sdObserver.observe(el); });
  }

  // ============================================
  // SERVICES PAGE — SCROLL ANIMATIONS & PARALLAX
  // ============================================
  var svcItems = document.querySelectorAll('.svc-item');
  if (svcItems.length) {
    var svcObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          svcObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    svcItems.forEach(function (el) { svcObserver.observe(el); });

    // Parallax on visual backgrounds
    window.addEventListener('scroll', function () {
      document.querySelectorAll('.svc-item-visual-bg').forEach(function (bg) {
        var rect = bg.getBoundingClientRect();
        var offset = (rect.top / window.innerHeight) * 30;
        bg.style.transform = 'translateY(' + offset + 'px)';
      });
    });
  }

  // ============================================
  // ARSLAN PAGE — ROTATING CONIC GRADIENT & TIMELINE
  // ============================================
  var arExpCards = document.querySelectorAll('.ar-exp-card');
  if (arExpCards.length) {
    var arAngle = 0;
    function arRotateGlow() {
      arAngle = (arAngle + 1) % 360;
      arExpCards.forEach(function (c) {
        c.style.setProperty('--angle', arAngle + 'deg');
      });
      requestAnimationFrame(arRotateGlow);
    }
    arRotateGlow();
  }

  // Arslan timeline fade-in
  var arTimeline = document.querySelector('.ar-approach-timeline[data-animate]');
  if (arTimeline) {
    var arTimelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          arTimelineObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    arTimelineObserver.observe(arTimeline);
  }

  // ============================================
  // LUXURY PAGE — SHOWCASE VIDEO SCROLL REVEAL
  // ============================================
  var luxShowcase = document.querySelector('.showcase-block[data-animate]');
  if (luxShowcase) {
    var luxShowcaseObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          luxShowcaseObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    luxShowcaseObs.observe(luxShowcase);
  }

  // ============================================
  // FINANCING PAGE — SCROLL ANIMATIONS
  // ============================================
  var finSections = document.querySelectorAll('#team, #finStrategiesSection');
  if (finSections.length) {
    var finObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.fin-strategy-card').forEach(function (el) {
            el.classList.add('is-visible');
          });
          finObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    finSections.forEach(function (s) { finObserver.observe(s); });
  }

});

/* Phone fields on every form: numbers only, auto-formatted as (703) 555-1234 */
(function () {
  function fmt(v) {
    var d = v.replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    d = d.slice(0, 10);
    if (d.length > 6) return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
    if (d.length > 3) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
    if (d.length > 0) return '(' + d;
    return '';
  }
  function prep(el) { el.setAttribute('inputmode', 'tel'); el.setAttribute('maxlength', '14'); }
  document.querySelectorAll('input[type="tel"]').forEach(prep);
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'tel') return;
    var before = el.value, out = fmt(before);
    if (out !== before) el.value = out;
  }, true);
  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'tel' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault();
  }, true);
})();
