(function ($) {
  "use strict";

  var sectionFiles = {
    hero: "data/hero.json",
    destinations: "data/destinations.json",
    packages: "data/packages.json",
    experiences: "data/experiences.json",
    social: "data/social-media.json",
    testimonials: "data/testimonials.json",
    blogs: "data/blogs.json",
    gallery: "data/gallery.json",
    promotions: "data/promotions.json",
    settings: "data/settings.json"
  };

  var currentSettings = { email: "hello@chaloghumne.com" };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function safeLink(value) {
    var link = String(value || "#").trim();
    return /^(https?:\/\/|mailto:|tel:|#|\/)/i.test(link) ? link : "#";
  }

  function safeImage(value) {
    var image = String(value || "").trim();
    return /^(https?:\/\/|\/|\.\/|\.\.\/|assets\/)/i.test(image) && !/["'<>\\()\s]/.test(image) ? image : "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80";
  }

  function loadSection(name) {
    var preview;
    try {
      preview = localStorage.getItem("cg-preview:" + name);
      if (preview) return $.Deferred().resolve(JSON.parse(preview)).promise();
    } catch (error) {
      localStorage.removeItem("cg-preview:" + name);
    }
    return $.ajax({ url: sectionFiles[name], dataType: "json", cache: false });
  }

  function getRecords(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;
    return [];
  }

  function renderHero(data) {
    var banners = getRecords(data).filter(function (banner) { return banner.enabled !== false; });
    if (!banners.length) return;
    var slides = banners.map(function (banner, index) {
      return '<div class="swiper-slide hero-slide" data-index="' + index + '" style="background-image:url(&quot;' + escapeHtml(safeImage(banner.image)) + '&quot;)"></div>';
    }).join("");
    $("#hero-slides").html(slides);

    function updateHero(index) {
      var banner = banners[index] || banners[0];
      $("#hero-title").html(escapeHtml(banner.title) + (banner.highlight ? "<br><em>" + escapeHtml(banner.highlight) + "</em>" : ""));
      $("#hero-description").text(banner.description || "");
      $("#hero-cta").text(banner.ctaText || "Find your journey").attr("href", safeLink(banner.ctaLink));
      $("#hero-cta").append(' <i class="fa-solid fa-arrow-right"></i>');
      $(".hero-note > span:first-child").text(String(index + 1).padStart(2, "0") + " / " + String(banners.length).padStart(2, "0"));
    }

    updateHero(0);
    if (window.Swiper) {
      new Swiper(".hero-swiper", {
        effect: "fade",
        loop: banners.length > 1,
        speed: 750,
        autoplay: banners.length > 1 ? { delay: 5200, disableOnInteraction: false } : false,
        navigation: { nextEl: ".hero-next", prevEl: ".hero-prev" },
        on: { slideChange: function () { updateHero(this.realIndex); } }
      });
    }
  }

  function renderDestinations(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#destination-grid").html(cards.map(function (item) {
      return '<article class="destination-card" data-destination="' + escapeHtml((item.name || "").toLowerCase()) + '"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.name) + '" loading="lazy"><div class="destination-card-content"><div class="destination-region">' + escapeHtml(item.region || "INDIA") + '</div><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description) + '</p><div class="destination-card-footer"><span>From <strong>' + escapeHtml(item.price || "Explore") + '</strong> / person</span><a href="' + escapeHtml(safeLink(item.link)) + '" aria-label="Explore ' + escapeHtml(item.name) + '"><i class="fa-solid fa-arrow-right"></i></a></div></div></article>';
    }).join("") || '<div class="section-loading">No destinations to show just yet.</div>');
  }

  function renderPackages(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#package-grid").html(cards.map(function (item) {
      var price = Number(item.offerPrice || item.price || 0).toLocaleString("en-IN");
      var oldPrice = item.offerPrice && Number(item.price) > Number(item.offerPrice) ? '<del>₹' + Number(item.price).toLocaleString("en-IN") + '</del>' : "";
      return '<article class="package-card"><div class="package-image"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' + (item.tag ? '<span class="package-tag">' + escapeHtml(item.tag) + '</span>' : "") + '</div><div class="package-content"><div class="package-meta"><span><i class="fa-solid fa-location-dot"></i>' + escapeHtml(item.destination) + '</span><span><i class="fa-regular fa-clock"></i>' + escapeHtml(item.duration) + '</span></div><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description) + '</p><div class="package-bottom"><div class="package-price"><small>From / person</small><strong>₹' + price + '</strong>' + oldPrice + '</div><a href="' + escapeHtml(safeLink(item.link || "#contact")) + '" data-enquire="' + escapeHtml(item.name) + '">View journey <i class="fa-solid fa-arrow-right"></i></a></div></div></article>';
    }).join("") || '<div class="section-loading">No journeys to show just yet.</div>');
  }

  function renderExperiences(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#experience-grid").html(cards.map(function (item) {
      return '<a class="experience-card" href="' + escapeHtml(safeLink(item.link || "#contact")) + '"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.name) + '" loading="lazy"><div class="experience-overlay"><span><i class="' + escapeHtml(item.icon || "fa-solid fa-compass") + '"></i></span><h3>' + escapeHtml(item.name) + '</h3></div></a>';
    }).join("") || '<div class="section-loading">No experiences to show just yet.</div>');
  }

  function renderSocial(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#social-grid").html(cards.map(function (item) {
      var icon = item.platform === "youtube" ? "fa-brands fa-youtube" : item.platform === "facebook" ? "fa-brands fa-facebook-f" : "fa-brands fa-instagram";
      return '<a class="social-card" href="' + escapeHtml(safeLink(item.link)) + '" target="_blank" rel="noreferrer"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.caption) + '" loading="lazy"><div class="social-card-content"><i class="' + icon + '"></i><p>' + escapeHtml(item.caption) + '</p></div></a>';
    }).join("") || '<div class="section-loading">No social posts to show just yet.</div>');
  }

  function renderTestimonials(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; });
    $("#testimonial-slides").html(cards.map(function (item) {
      var stars = Math.max(1, Math.min(5, Number(item.rating) || 5));
      return '<div class="swiper-slide"><article class="testimonial-card"><div class="testimonial-stars" aria-label="' + stars + ' out of 5 stars">' + "★".repeat(stars) + '</div><blockquote>“' + escapeHtml(item.quote) + '”</blockquote><div class="testimonial-person"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="" loading="lazy"><div><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.trip) + '</span></div></div></article></div>';
    }).join("") || '<div class="section-loading">No reviews to show just yet.</div>');
    if (window.Swiper && cards.length) {
      new Swiper(".testimonial-swiper", { slidesPerView: 1.15, spaceBetween: 12, navigation: { nextEl: ".testimonial-next", prevEl: ".testimonial-prev" }, breakpoints: { 640: { slidesPerView: 2, spaceBetween: 15 }, 1000: { slidesPerView: 3, spaceBetween: 18 } } });
    }
  }

  function renderBlogs(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#blog-grid").html(cards.map(function (item) {
      return '<article class="blog-card"><div class="blog-image"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.title) + '" loading="lazy"></div><div class="blog-content"><div class="blog-meta"><span>' + escapeHtml(item.date) + '</span><span>' + escapeHtml(item.category) + '</span></div><h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.summary) + '</p><a href="' + escapeHtml(safeLink(item.link)) + '">Read the story <i class="fa-solid fa-arrow-right"></i></a></div></article>';
    }).join("") || '<div class="section-loading">No stories to show just yet.</div>');
  }

  function renderGallery(data) {
    var cards = getRecords(data).filter(function (item) { return item.visible !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    $("#gallery-grid").html(cards.map(function (item) {
      return '<a class="gallery-item" href="' + escapeHtml(safeLink(item.link || "#social")) + '"><img src="' + escapeHtml(safeImage(item.image)) + '" alt="' + escapeHtml(item.caption) + '" loading="lazy"><span>' + escapeHtml(item.caption) + '</span></a>';
    }).join("") || '<div class="section-loading">No postcards to show just yet.</div>');
  }

  function renderPromotion(data) {
    var offer = getRecords(data).filter(function (item) { return item.visible !== false; })[0];
    if (!offer) { $("#offers").hide(); return; }
    $("#promo-kicker").html(escapeHtml(offer.kicker || "A LITTLE NUDGE TO GO").replace(/\n/g, "<br>"));
    $("#promo-heading").html(escapeHtml(offer.title || "A good time to go") + "<br><em>" + escapeHtml(offer.highlight || "somewhere.") + "</em>");
    $("#promo-description").text(offer.description || "");
    if (offer.code) $("#promo-description").append(" Use code ").append($("<strong>").text(offer.code)).append(" at checkout.");
    $("#promo-cta").text(offer.ctaText || "Explore journeys").attr("href", safeLink(offer.ctaLink || "#packages")).append(' <i class="fa-solid fa-arrow-right"></i>');
    $("#promo-fineprint").text(offer.finePrint || "Good things don't wait.");
    $("#promo-stamp-value").text(offer.stampValue || "GO");
    $("#promo-stamp-copy").html(escapeHtml(offer.stampCopy || "YOUR NEXT\nGREAT IDEA").replace(/\n/g, "<br>"));
    $(".promo-photo").css("background-image", 'url("' + safeImage(offer.image) + '")').attr("aria-label", offer.imageAlt || "A travel landscape");
  }

  function renderSettings(data) {
    currentSettings = data || currentSettings;
    var email = currentSettings.email || "hello@chaloghumne.com";
    $("#contact-email-link, #footer-email").attr("href", "mailto:" + email).contents().first().replaceWith(document.createTextNode(email));
    if (currentSettings.phone) $("#footer-phone").attr("href", "tel:" + currentSettings.phone.replace(/[^+\d]/g, "")).text(currentSettings.phone);
    if (currentSettings.address) $("#footer-address").text(currentSettings.address);
    [["instagram", "#footer-instagram"], ["facebook", "#footer-facebook"], ["youtube", "#footer-youtube"]].forEach(function (item) {
      if (currentSettings[item[0]]) $(item[1]).attr("href", safeLink(currentSettings[item[0]]));
    });
    if (currentSettings.instagram) $(".social-handle").attr("href", safeLink(currentSettings.instagram));
  }

  function showToast(message) {
    var toast = $("#site-toast");
    toast.text(message).addClass("is-visible");
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(function () { toast.removeClass("is-visible"); }, 3400);
  }

  function loadAll() {
    var renderers = {
      hero: renderHero,
      destinations: renderDestinations,
      packages: renderPackages,
      experiences: renderExperiences,
      social: renderSocial,
      testimonials: renderTestimonials,
      blogs: renderBlogs,
      gallery: renderGallery,
      promotions: renderPromotion,
      settings: renderSettings
    };

    Object.keys(renderers).forEach(function (name) {
      loadSection(name).done(function (data) {
        renderers[name](data);
        if (window.AOS) AOS.refresh();
      }).fail(function () {
        if (name === "settings") return;
        if (name === "promotions") { $("#offers").hide(); return; }
        $("#" + ({ hero: "hero-slides", destinations: "destination-grid", packages: "package-grid", experiences: "experience-grid", social: "social-grid", testimonials: "testimonial-slides", blogs: "blog-grid", gallery: "gallery-grid" })[name]).html('<div class="section-loading">Content could not load. Run this site through a local web server to load its JSON files.</div>');
      });
    });
  }

  $(function () {
    if (window.AOS) AOS.init({ duration: 650, once: true, offset: 70 });
    loadAll();

    $(window).on("scroll", function () {
      $(".site-header").toggleClass("is-scrolled", window.scrollY > 10);
    });

    $("#trip-search").on("submit", function (event) {
      event.preventDefault();
      var query = $("#destination-search").val().trim().toLowerCase();
      var cards = $(".destination-card");
      cards.removeClass("search-match");
      if (!query) {
        document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
        return;
      }
      var matches = cards.filter(function () { return $(this).data("destination").indexOf(query) !== -1; });
      if (matches.length) {
        matches.addClass("search-match");
        matches.first()[0].scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        showToast("No exact match yet. Tell us where you're dreaming of and we'll help.");
        document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
      }
    });

    $(document).on("click", "[data-enquire]", function (event) {
      var destinationInput = $(".contact-form [name='destination']");
      if (destinationInput.length) destinationInput.val($(this).data("enquire"));
      if ($(this).attr("href") === "#contact") {
        event.preventDefault();
        document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
      }
    });

    $("#newsletter-form").on("submit", function (event) {
      event.preventDefault();
      $("#newsletter-message").text("Thanks for stopping by. Newsletter signup needs a mailing-list connection to go live.");
      this.reset();
    });

    $("#contact-form").on("submit", function (event) {
      event.preventDefault();
      var fields = Object.fromEntries(new FormData(this).entries());
      var subject = encodeURIComponent("Trip enquiry from " + fields.name);
      var body = encodeURIComponent("Name: " + fields.name + "\nEmail: " + fields.email + "\nDestination: " + fields.destination + "\n\n" + fields.message);
      $("#contact-message").text("Your email app is opening with your note.");
      window.location.href = "mailto:" + encodeURIComponent(currentSettings.email || "hello@chaloghumne.com") + "?subject=" + subject + "&body=" + body;
    });

    var counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var element = entry.target;
        var target = Number(element.dataset.count);
        var start = performance.now();
        function tick(now) {
          var progress = Math.min((now - start) / 1100, 1);
          element.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3))).toLocaleString("en-IN");
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        observer.unobserve(element);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll("[data-count]").forEach(function (counter) { counterObserver.observe(counter); });
  });
})(jQuery);