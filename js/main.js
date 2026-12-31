/* =====================================================================
   الملوك للإلكترونيات - Al-Molok Electronics
   Interactive Scripts (Navbar, Filtering, Search, Modal, Countdown, WA)
   Designer: Eng:Molok - 774062905
   ===================================================================== */

(function () {
  'use strict';

  const STORE_WHATSAPP = '967774062905';

  /* -------------------------------------------------------------------
     1. Sticky Navbar Scroll Effect & Back-to-Top Button
     ------------------------------------------------------------------- */
  const navbar = document.getElementById('mainNavbar');
  const backToTopBtn = document.getElementById('backToTop');

  function handleScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (navbar) {
      navbar.classList.toggle('scrolled', y > 45);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('show', y > 420);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -------------------------------------------------------------------
     2. Auto-close mobile navbar when clicking a nav link
     ------------------------------------------------------------------- */
  const navCollapse = document.getElementById('navbarNav');
  if (navCollapse && window.bootstrap) {
    navCollapse.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        if (navCollapse.classList.contains('show')) {
          const instance = bootstrap.Collapse.getInstance(navCollapse);
          if (instance) instance.hide();
        }
      });
    });
  }

  /* -------------------------------------------------------------------
     3. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* -------------------------------------------------------------------
     4. Animated Number Counters
     ------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1400;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString('en-US') + suffix;
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent = target.toLocaleString('en-US') + suffix;
            }
          }
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((c) => countObserver.observe(c));
  }

  /* -------------------------------------------------------------------
     5. Rolling Countdown Timer for Exclusive Offers Banner
     ------------------------------------------------------------------- */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  if (cdDays && cdHours && cdMinutes && cdSeconds) {
    const STORAGE_KEY = 'almolok_offer_deadline';
    let deadline = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    const now = Date.now();
    // Keep a fresh 3-day rolling luxury offer window
    if (!deadline || deadline < now + 3600 * 1000) {
      deadline = now + (3 * 24 * 60 * 60 + 14 * 60 * 60 + 27 * 60) * 1000;
      try {
        localStorage.setItem(STORAGE_KEY, String(deadline));
      } catch (e) {
        // Ignore storage restrictions
      }
    }

    const pad = (n) => String(n).padStart(2, '0');
    function updateCountdown() {
      let diff = Math.max(0, deadline - Date.now());
      const days = Math.floor(diff / 86400000);
      diff %= 86400000;
      const hours = Math.floor(diff / 3600000);
      diff %= 3600000;
      const minutes = Math.floor(diff / 60000);
      diff %= 60000;
      const seconds = Math.floor(diff / 1000);

      cdDays.textContent = pad(days);
      cdHours.textContent = pad(hours);
      cdMinutes.textContent = pad(minutes);
      cdSeconds.textContent = pad(seconds);
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  /* -------------------------------------------------------------------
     6. Category Filter Pills & Live Search on Homepage
     ------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const searchInput = document.getElementById('productSearch');
  const deptBlocks = document.querySelectorAll('.dept-block');
  const noResultsEl = document.getElementById('noResults');
  const resultsCountEl = document.getElementById('resultsCount');

  let activeCategory = 'all';

  function applyFilters() {
    if (!deptBlocks.length) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let totalVisible = 0;

    deptBlocks.forEach((block) => {
      const cat = block.getAttribute('data-category');
      const catMatch = activeCategory === 'all' || cat === activeCategory;

      if (!catMatch) {
        block.classList.add('d-none');
        return;
      }

      const cards = block.querySelectorAll('.item-col');
      let visibleInBlock = 0;

      cards.forEach((col) => {
        const text = col.innerText.toLowerCase();
        const match = !query || text.includes(query);
        col.classList.toggle('d-none', !match);
        if (match) {
          visibleInBlock++;
          totalVisible++;
        }
      });

      block.classList.toggle('d-none', visibleInBlock === 0);
    });

    if (noResultsEl) {
      noResultsEl.classList.toggle('d-none', totalVisible > 0);
    }
    if (resultsCountEl) {
      resultsCountEl.textContent = totalVisible;
    }
  }

  if (filterButtons.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-filter');
        applyFilters();

        // Smooth scroll to products container when filtering a specific category
        if (activeCategory !== 'all') {
          const targetBlock = document.querySelector(`.dept-block[data-category="${activeCategory}"]`);
          if (targetBlock) {
            targetBlock.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  const resetFilterBtn = document.getElementById('resetFiltersBtn');
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      activeCategory = 'all';
      filterButtons.forEach((b) => b.classList.toggle('active', b.getAttribute('data-filter') === 'all'));
      applyFilters();
    });
  }

  // Initialize visible count
  applyFilters();

  /* -------------------------------------------------------------------
     7. Quick-View / Description Modal + Smart WhatsApp Image Transfer
     ------------------------------------------------------------------- */
  let currentProductData = null;

  function showToast(message) {
    let toast = document.getElementById('copyToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'copyToast';
      toast.className = 'copy-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="bi bi-check-circle-fill ms-1"></i> ${message}`;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function extractCardData(card) {
    const img = card.querySelector('.product-img-wrap img');
    const badge = card.querySelector('.card-badge-top');
    const title = card.querySelector('.product-title');
    const desc = card.querySelector('.product-desc');
    const specsEls = card.querySelectorAll('.specs-list li');
    const meta = card.querySelector('.product-meta-tag');
    const deptBlock = card.closest('.dept-block');
    const deptTitle = deptBlock ? deptBlock.querySelector('h3') : null;

    const imgRawSrc = img ? img.getAttribute('src') : '';
    const imgAbsUrl = img ? img.src : '';
    const specsArr = Array.from(specsEls).map((li) => li.textContent.trim()).filter(Boolean);
    const titleText = title ? title.textContent.trim() : '';
    const descText = desc ? desc.textContent.trim() : '';
    const deptText = deptTitle ? deptTitle.textContent.trim() : 'الملوك للإلكترونيات';
    const isHosted = /^https?:\/\//i.test(window.location.href) && !/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(window.location.href);

    let waText =
      `مرحباً متجر الملوك للإلكترونيات،\n` +
      `أرغب في طلب / حجز التالي:\n` +
      `━━━━━━━━━━━━━━\n` +
      `📦 الصنف / الخدمة: ${titleText}\n` +
      `🗂 القسم: ${deptText}\n`;

    if (specsArr.length) {
      waText += `✨ المواصفات:\n` + specsArr.map((s) => `• ${s}`).join('\n') + `\n`;
    }
    if (isHosted && imgAbsUrl) {
      waText += `🖼 صورة المنتج: ${imgAbsUrl}\n`;
    } else if (imgRawSrc) {
      const fileName = imgRawSrc.split('/').pop();
      waText += `🖼 مرجع صورة المنتج: ${fileName}\n`;
    }
    waText += `━━━━━━━━━━━━━━\nيرجى تأكيد السعر والتوفر. شكراً لكم!`;

    const waUrl = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(waText)}`;

    return {
      title: titleText,
      dept: deptText,
      badge: badge ? badge.textContent.trim() : 'الملوك للإلكترونيات',
      desc: descText,
      metaHtml: meta ? meta.innerHTML : '<i class="bi bi-patch-check-fill"></i> ضمان وجودة عالية',
      specsEls,
      specsArr,
      imgRawSrc,
      imgAbsUrl,
      imgAlt: img ? img.alt : titleText,
      waText,
      waUrl,
    };
  }

  // Convert any image (including SVG) into a crisp PNG Blob so WhatsApp / Clipboard accept it
  function imageToPngBlob(imgSrc) {
    return new Promise((resolve, reject) => {
      const tempImg = new Image();
      tempImg.crossOrigin = 'anonymous';
      tempImg.onload = () => {
        try {
          const w = tempImg.naturalWidth || 800;
          const h = tempImg.naturalHeight || 500;
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(tempImg, 0, 0, w, h);
          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('toBlob failed'));
          }, 'image/png', 0.95);
        } catch (err) {
          reject(err);
        }
      };
      tempImg.onerror = () => reject(new Error('image load failed'));
      tempImg.src = imgSrc;
    });
  }

  function safeFilename(title) {
    return (title || 'almolok-product')
      .replace(/[\\/:*?"<>|]/g, '')
      .trim()
      .slice(0, 42) + '.png';
  }

  const quickViewModalEl = document.getElementById('quickViewModal');
  const qvModal = quickViewModalEl && window.bootstrap ? new bootstrap.Modal(quickViewModalEl) : null;

  function openQuickView(data) {
    if (!qvModal || !data) return;
    currentProductData = data;
    const qvImage = document.getElementById('qvImage');
    const qvBadge = document.getElementById('qvBadge');
    const qvDept = document.getElementById('qvDept');
    const qvTitle = document.getElementById('qvTitle');
    const qvDesc = document.getElementById('qvDesc');
    const qvSpecs = document.getElementById('qvSpecs');
    const qvMeta = document.getElementById('qvMeta');
    const qvWaBtn = document.getElementById('qvWaBtn');

    if (qvImage) {
      qvImage.src = data.imgRawSrc;
      qvImage.alt = data.imgAlt;
    }
    if (qvBadge) qvBadge.textContent = data.badge;
    if (qvDept) qvDept.textContent = data.dept;
    if (qvTitle) qvTitle.textContent = data.title;
    if (qvDesc) qvDesc.textContent = data.desc;
    if (qvMeta) qvMeta.innerHTML = data.metaHtml;

    if (qvSpecs) {
      qvSpecs.innerHTML = '';
      data.specsEls.forEach((li) => qvSpecs.appendChild(li.cloneNode(true)));
    }
    if (qvWaBtn) {
      qvWaBtn.href = data.waUrl;
    }

    qvModal.show();
  }

  // WhatsApp Order Modal (Preview Image + Share File + Copy Image + Open WhatsApp)
  const waOrderModalEl = document.getElementById('waOrderModal');
  const waOrderModal = waOrderModalEl && window.bootstrap ? new bootstrap.Modal(waOrderModalEl) : null;

  let activeWaData = null;

  function openWaOrderModal(data) {
    if (!waOrderModal || !data) {
      window.open(data.waUrl, '_blank', 'noopener');
      return;
    }
    activeWaData = data;

    const waPreviewImg = document.getElementById('waPreviewImg');
    const waPreviewTitle = document.getElementById('waPreviewTitle');
    const waPreviewDept = document.getElementById('waPreviewDept');
    const waMsgPreview = document.getElementById('waMsgPreview');
    const waDirectLink = document.getElementById('waDirectLink');
    const waShareImgBtn = document.getElementById('waShareImgBtn');
    const waCopyImgBtn = document.getElementById('waCopyImgBtn');
    const waDownloadImgBtn = document.getElementById('waDownloadImgBtn');

    if (waPreviewImg) {
      waPreviewImg.src = data.imgRawSrc;
      waPreviewImg.alt = data.imgAlt;
    }
    if (waPreviewTitle) waPreviewTitle.textContent = data.title;
    if (waPreviewDept) waPreviewDept.textContent = data.dept;
    if (waMsgPreview) waMsgPreview.textContent = data.waText;
    if (waDirectLink) waDirectLink.href = data.waUrl;
    if (waDownloadImgBtn) {
      waDownloadImgBtn.href = data.imgRawSrc;
      waDownloadImgBtn.download = data.imgRawSrc.split('/').pop() || 'product.jpg';
    }

    // Show Web Share button only when the browser supports sharing files
    if (waShareImgBtn) {
      const canNativeShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
      waShareImgBtn.classList.toggle('d-none', !canNativeShare);
    }

    // Hide Clipboard image copy only if ClipboardItem API is absent
    if (waCopyImgBtn) {
      const canCopyImg = typeof ClipboardItem !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.write === 'function';
      waCopyImgBtn.classList.toggle('d-none', !canCopyImg);
    }

    waOrderModal.show();
  }

  // Share product image + full text directly to WhatsApp (Android/iOS/supported browsers)
  const waShareImgBtn = document.getElementById('waShareImgBtn');
  if (waShareImgBtn) {
    waShareImgBtn.addEventListener('click', async () => {
      if (!activeWaData) return;
      const originalHtml = waShareImgBtn.innerHTML;
      waShareImgBtn.disabled = true;
      waShareImgBtn.innerHTML = `<span class="spinner-border spinner-border-sm ms-1"></span> جاري تجهيز الصورة...`;

      try {
        const blob = await imageToPngBlob(activeWaData.imgRawSrc);
        const file = new File([blob], safeFilename(activeWaData.title), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: activeWaData.title,
            text: activeWaData.waText,
            files: [file],
          });
          showToast('تم فتح المشاركة مع صورة المنتج!');
        } else {
          window.open(activeWaData.waUrl, '_blank', 'noopener');
        }
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          window.open(activeWaData.waUrl, '_blank', 'noopener');
          showToast('تم فتح واتساب بتفاصيل المنتج!');
        }
      } finally {
        waShareImgBtn.disabled = false;
        waShareImgBtn.innerHTML = originalHtml;
      }
    });
  }

  // Copy product image to clipboard so user can press Ctrl+V / Paste in WhatsApp
  const waCopyImgBtn = document.getElementById('waCopyImgBtn');
  if (waCopyImgBtn) {
    waCopyImgBtn.addEventListener('click', async () => {
      if (!activeWaData) return;
      const originalHtml = waCopyImgBtn.innerHTML;
      waCopyImgBtn.disabled = true;
      try {
        const blob = await imageToPngBlob(activeWaData.imgRawSrc);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        waCopyImgBtn.innerHTML = `<i class="bi bi-check2-all ms-1"></i> تم نسخ الصورة!`;
        showToast('تم نسخ صورة المنتج — الصقها (Ctrl+V) داخل محادثة واتساب!');
        setTimeout(() => {
          waCopyImgBtn.innerHTML = originalHtml;
        }, 2400);
      } catch (err) {
        showToast('اضغط "تحميل الصورة" ثم أرفقها في واتساب.');
        waCopyImgBtn.innerHTML = originalHtml;
      } finally {
        waCopyImgBtn.disabled = false;
      }
    });
  }

  // Delegate clicks for Description toggle button, Eye button, and Product WhatsApp buttons
  document.addEventListener('click', (e) => {
    const descToggleBtn = e.target.closest('.btn-desc-royal');
    if (descToggleBtn) {
      e.preventDefault();
      const targetId = descToggleBtn.getAttribute('aria-controls');
      const collapseEl = targetId ? document.getElementById(targetId) : null;
      if (collapseEl) {
        const isExpanded = descToggleBtn.getAttribute('aria-expanded') === 'true';
        const newExpanded = !isExpanded;

        descToggleBtn.setAttribute('aria-expanded', String(newExpanded));
        collapseEl.setAttribute('aria-hidden', String(!newExpanded));
        collapseEl.classList.toggle('is-expanded', newExpanded);

        const labelEl = descToggleBtn.querySelector('.toggle-label');
        if (labelEl) {
          labelEl.textContent = newExpanded ? 'إخفاء الوصف والمواصفات' : 'عرض الوصف والمواصفات';
        }
      } else {
        const card = descToggleBtn.closest('.product-card');
        if (card) openQuickView(extractCardData(card));
      }
      return;
    }

    const qvTrigger = e.target.closest('.card-quickview-btn');
    if (qvTrigger) {
      const card = qvTrigger.closest('.product-card');
      if (!card) return;
      openQuickView(extractCardData(card));
      return;
    }

    const waTrigger = e.target.closest('.product-card .btn-whatsapp');
    if (waTrigger && waOrderModal) {
      e.preventDefault();
      const card = waTrigger.closest('.product-card');
      if (!card) return;
      openWaOrderModal(extractCardData(card));
      return;
    }

    const qvWaTrigger = e.target.closest('#qvWaBtn');
    if (qvWaTrigger && currentProductData && waOrderModal) {
      e.preventDefault();
      if (qvModal) qvModal.hide();
      setTimeout(() => openWaOrderModal(currentProductData), 220);
    }
  });

  /* -------------------------------------------------------------------
     8. Contact Form -> Direct WhatsApp Dispatch + Validation
     ------------------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formAlert = document.getElementById('contactFormAlert');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.classList.add('was-validated');
        return;
      }

      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const service = document.getElementById('serviceType').value;
      const message = document.getElementById('clientMessage').value.trim();

      const fullText =
        `مرحباً متجر الملوك للإلكترونيات،\n` +
        `الاسم: ${name}\n` +
        `رقم التواصل: ${phone}\n` +
        `القسم / الطلب: ${service}\n` +
        `التفاصيل: ${message}`;

      const waUrl = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(fullText)}`;

      if (formAlert) {
        formAlert.classList.remove('d-none');
        formAlert.innerHTML =
          `<i class="bi bi-check-circle-fill ms-2"></i> تم تجهيز رسالتك بنجاح! جاري تحويلك إلى واتساب متجر الملوك للإلكترونيات (774062905)...`;
      }

      window.open(waUrl, '_blank', 'noopener');
      contactForm.reset();
      contactForm.classList.remove('was-validated');
    });
  }

  /* -------------------------------------------------------------------
     9. Dynamic Copyright Year
     ------------------------------------------------------------------- */
  const yearEls = document.querySelectorAll('.current-year');
  const currentYear = new Date().getFullYear();
  yearEls.forEach((el) => {
    el.textContent = currentYear;
  });

  /* -------------------------------------------------------------------
     10. Suppress 'Powered by Netlify' HUD Badge
     ------------------------------------------------------------------- */
  function removeNetlifyBadge() {
    const iframes = document.querySelectorAll(
      'iframe[data-nl-ready], iframe[style*="2147483645"], iframe[style*="z-index: 2147483645"]'
    );
    iframes.forEach((f) => f.remove());
    const scripts = document.querySelectorAll('script[data-nf-variant]');
    scripts.forEach((s) => s.remove());
  }

  removeNetlifyBadge();

  if (window.MutationObserver) {
    const badgeObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) {
            if (
              (node.tagName === 'IFRAME' &&
                (node.style?.zIndex === '2147483645' ||
                  node.getAttribute('style')?.includes('2147483645') ||
                  node.dataset?.nlReady)) ||
              (node.tagName === 'SCRIPT' && node.dataset && node.dataset.nfVariant)
            ) {
              node.remove();
            }
          }
        }
      }
    });

    if (document.documentElement) {
      badgeObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
})();
