/*
  React-friendly version of the template's custom.js.
  - Theme.initGlobal(): once, for things that live outside page content (sticky header, back-to-top, smooth scroll, cursor, WOW).
  - Theme.initPage(root): after each page renders (carousels, counters, banner slider, parallax).
  - Theme.destroyPage(root): before a page unmounts, so plugins release the DOM React owns.
*/
(function ($) {
  'use strict';
  var Theme = {};
  var lenis = null;

  Theme.initGlobal = function () {
    if (Theme._global) return;
    Theme._global = true;

    // Sticky header
    var lastScrollTop = 0;
    $(window).on('scroll.theme', function () {
      var $header = $('.header');
      var windowTop = $(window).scrollTop();
      if (windowTop >= ($header.outerHeight() || 0)) $header.addClass('is-sticky');
      else $header.removeClass('is-sticky sticky-show');
      if ($header.hasClass('is-sticky')) {
        if (windowTop < lastScrollTop) $header.addClass('sticky-show');
        else $header.removeClass('sticky-show');
      }
      lastScrollTop = windowTop;
    });

    // Back to top with progress ring
    var progressPath = document.querySelector('.back-to-top path');
    if (progressPath) {
      var pathLength = progressPath.getTotalLength();
      progressPath.style.transition = 'none';
      progressPath.style.strokeDasharray = pathLength + ' ' + pathLength;
      progressPath.style.strokeDashoffset = pathLength;
      progressPath.getBoundingClientRect();
      progressPath.style.transition = 'stroke-dashoffset 10ms linear';
      var update = function () {
        var scroll = $(window).scrollTop();
        var height = $(document).height() - $(window).height();
        progressPath.style.strokeDashoffset = height > 0 ? pathLength - (scroll * pathLength) / height : pathLength;
        $('.back-to-top').toggleClass('active-progress', scroll > 300);
      };
      update();
      $(window).on('scroll.theme', update);
      $(document).on('click', '.back-to-top', function (e) {
        e.preventDefault();
        Theme.scrollTop(false);
      });
    }

    // Lenis smooth scroll
    if (window.Lenis) {
      lenis = new Lenis({ smoothWheel: true, smoothTouch: true, lerp: 0.1 });
      $(document).on('wheel touchstart touchmove', '.lenis-scroll-disable', function (e) {
        e.stopPropagation();
      });
      var raf = function (time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
    var updateScrollbar = function () {
      var html = document.documentElement;
      html.style.setProperty('--scrollbar-width', html.scrollHeight > html.clientHeight ? '4px' : '0px');
    };
    window.addEventListener('resize', updateScrollbar);
    updateScrollbar();

    // Cursor (event delegation, so links added later still work)
    var cursor = document.querySelector('#cursor');
    if (cursor) {
      var circle = cursor.querySelector('.cursor__circle');
      var mouse = { x: -100, y: -100 }, pos = { x: 0, y: 0 }, speed = 0.1;
      window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
      var loop = function () {
        var dx = Math.round(mouse.x - pos.x), dy = Math.round(mouse.y - pos.y);
        pos.x += dx * speed; pos.y += dy * speed;
        var angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        var squeeze = Math.min(Math.sqrt(dx * dx + dy * dy) / 1500, 0.15);
        cursor.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
        circle.style.transform = 'rotate(' + angle + 'deg) scale(' + (1 + squeeze) + ',' + (1 - squeeze) + ')';
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      $(document)
        .on('mouseenter', '[data-cursor-type]', function () {
          cursor.classList.add(this.getAttribute('data-cursor-type'));
          cursor.setAttribute('data-cursor-text', this.getAttribute('data-custom-text') || 'Drag');
        })
        .on('mouseleave', '[data-cursor-type]', function () {
          cursor.classList.remove(this.getAttribute('data-cursor-type'));
          cursor.removeAttribute('data-cursor-text');
        })
        .on('mouseenter', 'a:not(.cursor-style)', function () { cursor.classList.add('cursor-link'); })
        .on('mouseleave', 'a:not(.cursor-style)', function () { cursor.classList.remove('cursor-link'); });
    }

    // WOW animations (live mode picks up content rendered later)
    if (window.WOW) {
      new WOW({ boxClass: 'wow', animateClass: 'animated', offset: 100, mobile: true, live: true }).init();
    }
  };

  Theme.scrollTop = function (immediate) {
    if (lenis) lenis.scrollTo(0, { immediate: !!immediate });
    else window.scrollTo(0, 0);
  };

  Theme.closeMenus = function () {
    if (!window.bootstrap) return;
    document.querySelectorAll('.offcanvas.show').forEach(function (el) {
      var inst = bootstrap.Offcanvas.getInstance(el);
      if (inst) inst.hide();
    });
    document.querySelectorAll('[data-bs-toggle="dropdown"]').forEach(function (el) {
      var inst = bootstrap.Dropdown.getInstance(el);
      if (inst) inst.hide();
    });
  };

  Theme.initPage = function (root) {
    var $root = $(root || document);

    // Counters
    $root.find('.counter').each(function () {
      var $elem = $(this);
      if ($.fn.appear && $.fn.countTo) {
        $elem.appear(function () { $elem.find('.timer').countTo(); });
      }
    });

    // Owl carousels
    if ($.fn.owlCarousel) {
      $root.find('div.owl-carousel').each(function () {
        var $this = $(this);
        if ($this.hasClass('owl-loaded')) return;
        var d = function (k, def) { var v = $this.data(k); return v === undefined || v === '' ? def : v; };
        $this.owlCarousel({
          loop: d('loop', true),
          center: d('center', false),
          items: d('items', 1),
          responsive: {
            0: { items: d('xx-items', 1) },
            576: { items: d('xs-items', 1) },
            768: { items: d('sm-items', 2) },
            992: { items: d('md-items', 3) },
            1200: { items: d('lg-items', 4) },
            1400: { items: d('items', 1) }
          },
          dots: d('nav-dots', false),
          autoplayTimeout: d('autospeed', 5000),
          smartSpeed: d('smartspeed', 1000),
          autoHeight: d('autoheight', false),
          margin: d('space', 30),
          nav: d('nav-arrow', false),
          navText: ["<i class='fas fa-chevron-left'></i>", "<i class='fas fa-chevron-right'></i>"],
          autoplay: d('autoplay', true),
          autoplayHoverPause: true
        });
      });
    }

    // Ken Burns hero slider
    var $bg = $root.find('#bg-slider');
    if ($bg.length && $.fn.kenburnsy && !$bg.data('kb-init')) {
      $bg.data('kb-init', true).kenburnsy({ fullscreen: false });
    }

    // Parallax banners
    if (window.jarallax) {
      var els = $root.find('.jarallax').toArray();
      if (els.length) jarallax(els, { speed: 0.8 });
    }

    if (window.WOW) {
      // make sure elements already in view animate
      window.dispatchEvent(new Event('scroll'));
    }
  };

  Theme.destroyPage = function (root) {
    var $root = $(root || document);
    if ($.fn.owlCarousel) {
      $root.find('div.owl-carousel.owl-loaded').each(function () {
        $(this).trigger('destroy.owl.carousel');
      });
    }
    if (window.jarallax) {
      var els = $root.find('.jarallax').toArray();
      if (els.length) jarallax(els, 'destroy');
    }
  };

  window.Theme = Theme;
})(jQuery);
