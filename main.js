/* ==========================================================================
   Main JavaScript — Progressive Enhancement (Zero Dependencies)
   ========================================================================== */

(function () {
  'use strict';

  const CASE_STUDIES = {
    'gpu-simulator': {
      eyebrow: 'Intel Technology India · Apr 2021 – Present',
      title: 'Next-Gen GPU Video Pipeline Functional Simulator',
      problem:
        'Before silicon tape-out and early hardware availability, architecture, hardware validation, and driver teams need a bit-exact software model of next-generation Intel graphics video pipelines to verify functional correctness and unblock software bring-up.',
      highlights: [
        'Developed functional simulator modules modeling next-generation Intel graphics video processing pipelines.',
        'Maintained bit-exact behavioral alignment with architecture specifications so the simulator acts as the golden reference model for hardware validation.',
        'Supported the simulator as an execution target for early media driver validation ahead of hardware availability.',
        'Collaborated daily with Architects, Hardware Design Engineers, and Validation teams across global time zones.'
      ],
      impact:
        'Enabled parallel pre-silicon validation across hardware and driver teams while catching architectural edge cases early in the product cycle.',
      tags: ['C++', 'Video Pipelines', 'Functional Simulation', 'Hardware Validation', 'Perforce', 'JIRA'],
      scope: 'Role: GPU SDE · Golden Reference Architecture'
    },
    'video-codecs': {
      eyebrow: 'Intel Technology India · Media & Algorithms',
      title: 'Video Enhancement, Scaling & Codec Quality Metrics',
      problem:
        'Next-generation media engines must deliver sharper visual fidelity and higher encoding efficiency across diverse bitrates and resolutions without breaking strict hardware pipeline constraints.',
      highlights: [
        'Implemented advanced video enhancement and scaling algorithms directly inside the graphics functional pipeline.',
        'Built and delivered codec quality-metric features used to evaluate and drive improvements in video encoding quality.',
        'Created, enabled, and validated key media workloads to benchmark functional accuracy and pipeline behavior.'
      ],
      impact:
        'Improved measurable video encoding quality and expanded automated media workload coverage for pre-silicon verification.',
      tags: ['C++', 'Python', 'Video Enhancement', 'Scaling Algorithms', 'Codec Metrics', 'Intel VTune'],
      scope: 'Role: GPU SDE · Media Quality & Workloads'
    },
    'heterogeneous-port': {
      eyebrow: 'TCS – Center of Excellence R&D · Feb 2020 – Apr 2021',
      title: 'Heterogeneous C++ Image Processing Port (POC to Production)',
      problem:
        'A large CPU-bound C++ image processing codebase faced severe throughput bottlenecks and needed to leverage heterogeneous CPU and GPU accelerator infrastructure.',
      highlights: [
        'Profiled and assessed compute hotspots, memory transfers, and parallelization boundaries across Ubuntu and SLES Linux environments.',
        'Led a proof-of-concept initiative to port core C++ image processing kernels onto a heterogeneous computing platform.',
        'Presented technical architecture and performance results directly to the customer, converting the POC into a full-scale project.',
        'Helped draft the Standard Operating Procedure (SOP) document and led the engineering team through production delivery.'
      ],
      impact:
        'Successfully transitioned a strategic R&D POC into a customer-approved full-scale heterogeneous computing project with repeatable SOPs.',
      tags: ['C++', 'CUDA', 'OpenCL', 'DPC++', 'OpenMP', 'NVIDIA Nsight', 'Ubuntu / SLES Linux'],
      scope: 'Role: HPC Developer · Technical Lead'
    },
    'lockfree-cpp': {
      eyebrow: 'TCS – R&D · Aug 2017 – Feb 2020',
      title: 'Lock-Free Synchronization & Static C++ Libraries',
      problem:
        'High-concurrency enterprise systems experienced lock contention and latency spikes across inter-process and inter-thread communication (IPC/ITC) paths inside shared static C++ libraries.',
      highlights: [
        'Developed and continuously enhanced foundational static C++ libraries with strict attention to performance, scalability, and maintainability.',
        'Analyzed and debugged complex multi-threaded race conditions and IPC/ITC synchronization bottlenecks.',
        'Conducted an internal R&D proof-of-concept evaluating lock-free atomic operations as a replacement for mutex-based synchronization.'
      ],
      impact:
        'Delivered measurable runtime performance improvements across core libraries and validated lower-contention concurrency patterns for multi-threaded workloads.',
      tags: ['C++', 'Static Libraries', 'Atomics', 'IPC / ITC', 'Multi-Threading', 'Visual Studio', 'Make'],
      scope: 'Role: C++ Systems Engineer · Core R&D'
    }
  };

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Clipboard Helper (Modern API + Fallback)
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fall through to legacy fallback
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  /* ------------------------------------------------------------------------
     Theme Manager
     ------------------------------------------------------------------------ */
  function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme, persist) {
      document.documentElement.setAttribute('data-theme', theme);
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
      }
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#fafafa');
      }
      if (persist) {
        try {
          localStorage.setItem('theme', theme);
        } catch (_) {
          // Ignore storage quota / privacy mode errors
        }
      }
    }

    const initial = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(initial, false);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }

    if (window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', (event) => {
        try {
          if (!localStorage.getItem('theme')) {
            applyTheme(event.matches ? 'dark' : 'light', false);
          }
        } catch (_) {
          applyTheme(event.matches ? 'dark' : 'light', false);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Spy & Reveal Animations
     ------------------------------------------------------------------------ */
  function initObservers() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('[data-nav]');

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );

      revealEls.forEach((el) => revealObserver.observe(el));

      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
              });
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );

      sections.forEach((sec) => {
        if (sec.id !== 'top') spyObserver.observe(sec);
      });
    } else {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    }
  }

  /* ------------------------------------------------------------------------
     Project Filtering & Subtle Spotlight Border
     ------------------------------------------------------------------------ */
  function initProjects() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        filterButtons.forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          card.classList.toggle('is-hidden', !matches);
          if (matches) {
            card.classList.add('is-revealed');
          }
        });
      });
    });

    // Progressive pointer spotlight for fine-pointer devices
    const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (finePointer && !reducedMotion) {
      cards.forEach((card) => {
        card.addEventListener('pointermove', (event) => {
          const rect = card.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty('--mouse-x', x.toFixed(1) + '%');
          card.style.setProperty('--mouse-y', y.toFixed(1) + '%');
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Accessible Case Study Modal (Focus Trap + Escape)
     ------------------------------------------------------------------------ */
  function initModal() {
    const backdrop = document.getElementById('case-study-modal');
    if (!backdrop) return;

    const dialog = backdrop.querySelector('.modal-dialog');
    const closeBtn = document.getElementById('modal-close');
    const discussBtn = document.getElementById('modal-discuss-btn');
    const eyebrowEl = document.getElementById('modal-eyebrow');
    const titleEl = document.getElementById('modal-title');
    const problemEl = document.getElementById('modal-problem');
    const highlightsEl = document.getElementById('modal-highlights');
    const impactEl = document.getElementById('modal-impact');
    const tagsEl = document.getElementById('modal-tags');
    const scopeEl = document.getElementById('modal-scope');

    let lastFocused = null;

    function getFocusable() {
      return Array.from(
        dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
    }

    function openModal(projectId, triggerEl) {
      const data = CASE_STUDIES[projectId];
      if (!data) return;

      lastFocused = triggerEl || document.activeElement;
      eyebrowEl.textContent = data.eyebrow;
      titleEl.textContent = data.title;
      problemEl.textContent = data.problem;
      impactEl.textContent = data.impact;
      scopeEl.textContent = data.scope;

      highlightsEl.innerHTML = '';
      data.highlights.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        highlightsEl.appendChild(li);
      });

      tagsEl.innerHTML = '';
      data.tags.forEach((tagText) => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = tagText;
        tagsEl.appendChild(span);
      });

      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');

      closeBtn.focus();
    }

    function closeModal() {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.querySelectorAll('.case-study-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(btn.getAttribute('data-project-id'), btn);
      });
    });

    closeBtn.addEventListener('click', closeModal);

    if (discussBtn) {
      discussBtn.addEventListener('click', () => {
        closeModal();
        const nameInput = document.getElementById('contact-name');
        if (nameInput) {
          setTimeout(() => nameInput.focus(), 200);
        }
      });
    }

    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!backdrop.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Experience Timeline Accordions
     ------------------------------------------------------------------------ */
  function initTimeline() {
    const items = Array.from(document.querySelectorAll('.timeline-item'));
    const toggleAllBtn = document.getElementById('toggle-all-timeline');

    function syncToggleAllLabel() {
      if (!toggleAllBtn) return;
      const allExpanded = items.every((item) => item.classList.contains('is-expanded'));
      toggleAllBtn.textContent = allExpanded ? 'Collapse All Details' : 'Expand All Details';
    }

    items.forEach((item) => {
      const btn = item.querySelector('.timeline-toggle');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const expanded = item.classList.toggle('is-expanded');
        btn.setAttribute('aria-expanded', String(expanded));
        syncToggleAllLabel();
      });
    });

    if (toggleAllBtn) {
      syncToggleAllLabel();
      toggleAllBtn.addEventListener('click', () => {
        const allExpanded = items.every((item) => item.classList.contains('is-expanded'));
        const nextState = !allExpanded;
        items.forEach((item) => {
          item.classList.toggle('is-expanded', nextState);
          const btn = item.querySelector('.timeline-toggle');
          if (btn) btn.setAttribute('aria-expanded', String(nextState));
        });
        syncToggleAllLabel();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Copy Buttons, Validated Contact Form & Print Resume
     ------------------------------------------------------------------------ */
  function initContactAndPrint() {
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy-target');
        const label = btn.getAttribute('data-copy-label') || 'Value';
        const labelSpan = btn.querySelector('span');
        const ok = await copyText(value);
        if (ok) {
          showToast(label + ' copied to clipboard');
          if (labelSpan) {
            const prev = labelSpan.textContent;
            labelSpan.textContent = 'Copied!';
            setTimeout(() => {
              labelSpan.textContent = prev;
            }, 1800);
          }
        } else {
          showToast('Unable to copy automatically — please copy manually');
        }
      });
    });

    document.querySelectorAll('[data-action="print-resume"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.print();
      });
    });

    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameEl = document.getElementById('contact-name');
    const emailEl = document.getElementById('contact-email');
    const topicEl = document.getElementById('contact-topic');
    const msgEl = document.getElementById('contact-message');
    const copyDraftBtn = document.getElementById('copy-draft-btn');

    function setError(input, errId, message) {
      const errEl = document.getElementById(errId);
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (errEl) errEl.textContent = message || '';
      return !message;
    }

    function validate() {
      const nameVal = nameEl.value.trim();
      const emailVal = emailEl.value.trim();
      const msgVal = msgEl.value.trim();

      const okName = setError(
        nameEl,
        'err-name',
        nameVal.length < 2 ? 'Please enter your name (at least 2 characters).' : ''
      );

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const okEmail = setError(
        emailEl,
        'err-email',
        !emailRegex.test(emailVal) ? 'Please enter a valid email address.' : ''
      );

      const okMsg = setError(
        msgEl,
        'err-message',
        msgVal.length < 10 ? 'Please write a short message (at least 10 characters).' : ''
      );

      return okName && okEmail && okMsg;
    }

    [
      [nameEl, 'err-name'],
      [emailEl, 'err-email'],
      [msgEl, 'err-message']
    ].forEach(([el, errId]) => {
      el.addEventListener('input', () => {
        if (el.getAttribute('aria-invalid') === 'true') {
          setError(el, errId, '');
        }
      });
    });

    function buildFormattedBody() {
      return [
        'Hi Karteek,',
        '',
        msgEl.value.trim(),
        '',
        '---',
        'From: ' + nameEl.value.trim() + ' (' + emailEl.value.trim() + ')',
        'Topic: ' + topicEl.value
      ].join('\n');
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!validate()) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const subject = '[' + topicEl.value + '] Message from ' + nameEl.value.trim();
      const body = buildFormattedBody();
      const mailtoUri =
        'mailto:sherikarteek@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);

      window.location.href = mailtoUri;
      showToast('Opening your email client with the prepared message');
    });

    if (copyDraftBtn) {
      copyDraftBtn.addEventListener('click', async () => {
        if (!validate()) return;
        const draft =
          'To: sherikarteek@gmail.com\nSubject: [' +
          topicEl.value +
          '] Message from ' +
          nameEl.value.trim() +
          '\n\n' +
          buildFormattedBody();
        const ok = await copyText(draft);
        showToast(ok ? 'Formatted message draft copied to clipboard' : 'Could not copy draft');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Footer Year & Boot
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initTheme();
  initMobileNav();
  initObservers();
  initProjects();
  initModal();
  initTimeline();
  initContactAndPrint();
})();
