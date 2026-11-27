(function ($) {
  "use strict";

  var sections = [
    { key: "hero", label: "Hero banners", icon: "fa-solid fa-panorama", description: "Choose the first stories visitors see.", file: "../data/hero.json", template: { title: "A new way somewhere.", highlight: "Start here.", description: "Add a short, inviting introduction.", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=85", ctaText: "Find your journey", ctaLink: "#packages", enabled: true, order: 1 } },
    { key: "destinations", label: "Destinations", icon: "fa-solid fa-map-location-dot", description: "Shape the places your visitors can explore.", file: "../data/destinations.json", template: { name: "New destination", region: "INDIA", description: "A short description of this place.", image: "", price: "Explore", link: "#packages", visible: true, featured: false, order: 1 } },
    { key: "packages", label: "Tour packages", icon: "fa-solid fa-suitcase-rolling", description: "Keep the journeys, details and offers up to date.", file: "../data/packages.json", template: { name: "A new journey", destination: "India", duration: "5 days / 4 nights", description: "What makes this trip worth taking?", image: "", price: 25000, offerPrice: 0, tag: "NEW JOURNEY", visible: true, order: 1, link: "#contact" } },
    { key: "experiences", label: "Experiences", icon: "fa-solid fa-person-hiking", description: "Give travellers a feel for the way they could go.", file: "../data/experiences.json", template: { name: "A new experience", image: "", icon: "fa-solid fa-compass", visible: true, order: 1, link: "#packages" } },
    { key: "social", label: "Social media", icon: "fa-brands fa-instagram", description: "Curate the latest postcards from the road.", file: "../data/social-media.json", template: { platform: "instagram", caption: "A little note from the road.", image: "", link: "https://instagram.com", visible: true, order: 1 } },
    { key: "testimonials", label: "Testimonials", icon: "fa-solid fa-quote-left", description: "Share the words travellers bring home.", file: "../data/testimonials.json", template: { name: "Traveller name", trip: "Destination and month", quote: "What did the journey feel like?", image: "", rating: 5, visible: true } },
    { key: "blogs", label: "Travel journal", icon: "fa-solid fa-book-open", description: "Publish notes and stories from the road.", file: "../data/blogs.json", template: { title: "A story from somewhere", summary: "A short introduction to this article.", image: "", date: "01 JAN 2026", category: "ON THE ROAD", link: "#contact", visible: true, order: 1 } },
    { key: "gallery", label: "Image gallery", icon: "fa-regular fa-images", description: "Pick the moments that make people want to go.", file: "../data/gallery.json", template: { caption: "A moment from the road", image: "", link: "#destinations", visible: true, order: 1 } },
    { key: "promotions", label: "Promotional banner", icon: "fa-solid fa-tag", description: "Keep the seasonal offer and its call to action fresh.", file: "../data/promotions.json", template: { kicker: "A LITTLE NUDGE TO GO", title: "Take 15% off", highlight: "your next story.", description: "Book a summer escape before the good dates disappear.", code: "GOFAR15", ctaText: "Find your summer", ctaLink: "#packages", finePrint: "Terms apply. Good things don't wait.", image: "", imageAlt: "A peaceful mountain lake at sunset", stampValue: "15%", stampCopy: "OFF\nYOUR NEXT\nGREAT IDEA", visible: true, order: 1 } },
    { key: "settings", label: "Contact & social", icon: "fa-solid fa-sliders", description: "Update contact details and social profiles.", file: "../data/settings.json", settings: true, template: {} }
  ];

  var activeKey = "destinations";
  var currentData = [];
  var selectedIndex = -1;
  var loading = false;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function activeSection() {
    return sections.find(function (section) { return section.key === activeKey; });
  }

  function toast(message) {
    var element = $("#admin-toast");
    element.text(message).addClass("is-visible");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(function () { element.removeClass("is-visible"); }, 3000);
  }

  function readLocal(key) {
    try {
      var local = localStorage.getItem(key);
      return local ? JSON.parse(local) : null;
    } catch (error) {
      localStorage.removeItem(key);
      return null;
    }
  }

  function persist() {
    try {
      localStorage.setItem("cg-admin:draft:" + activeKey, JSON.stringify(currentData));
      localStorage.setItem("cg-preview:" + activeKey, JSON.stringify(currentData));
      $(".draft-indicator").html('<i class="fa-solid fa-circle"></i> Browser draft');
      updateRecordLabels();
    } catch (error) {
      toast("This browser could not save the draft. Export the JSON to keep your changes.");
    }
  }

  function records() {
    return Array.isArray(currentData) ? currentData : [];
  }

  function titleFor(record) {
    return record.name || record.title || record.caption || record.platform || record.brandName || "Untitled item";
  }

  function subtitleFor(record) {
    return record.destination || record.region || record.trip || record.category || record.date || record.duration || "Content item";
  }

  function isVisible(record) {
    if (typeof record.enabled === "boolean") return record.enabled;
    if (typeof record.visible === "boolean") return record.visible;
    return true;
  }

  function renderNavigation() {
    $("#content-nav").html(sections.map(function (section) {
      return '<button class="nav-section' + (section.key === activeKey ? " is-active" : "") + '" type="button" data-section="' + section.key + '"><i class="' + section.icon + '"></i><span>' + escapeHtml(section.label) + '</span></button>';
    }).join(""));
  }

  function renderSection() {
    var section = activeSection();
    $("#section-title").text(section.label);
    $("#section-crumb").text(section.label.toUpperCase());
    $("#section-description").text(section.description);
    $("#record-form").removeClass("is-visible").empty();
    $("#editor-empty").show();
    selectedIndex = -1;
    if (section.settings) {
      currentData = currentData && !Array.isArray(currentData) ? currentData : {};
      $("#item-count").text("Site details");
      $("#record-list").html('<div class="record-item is-active" data-index="0"><div class="record-thumb"><div class="record-letter"><i class="fa-solid fa-sliders"></i></div></div><div class="record-summary"><strong>Contact & social links</strong><span>Global website settings</span></div></div>');
      selectedIndex = 0;
      renderForm(currentData);
      return;
    }
    var items = records();
    $("#item-count").text(items.length + (items.length === 1 ? " item" : " items"));
    if (!items.length) {
      $("#record-list").html('<div class="empty-list">Nothing here yet. Add an item to get started.</div>');
      return;
    }
    $("#record-list").html(items.map(function (record, index) {
      var image = record.image ? '<img src="' + escapeHtml(record.image) + '" alt="">' : '<div class="record-letter">' + escapeHtml(titleFor(record).charAt(0).toUpperCase()) + '</div>';
      return '<div class="record-item" data-index="' + index + '" tabindex="0" role="button" aria-label="Edit ' + escapeHtml(titleFor(record)) + '"><div class="record-thumb">' + image + '</div><div class="record-summary"><strong>' + escapeHtml(titleFor(record)) + '</strong><span>' + escapeHtml(subtitleFor(record)) + '</span></div><span class="record-status' + (isVisible(record) ? "" : " is-hidden") + '" title="' + (isVisible(record) ? "Visible" : "Hidden") + '"></span></div>';
    }).join(""));
  }

  function fieldLabel(key) {
    return key.replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, function (letter) { return letter.toUpperCase(); });
  }

  function fieldType(key, value) {
    if (typeof value === "boolean") return "boolean";
    if (typeof value === "number") return "number";
    if (key === "description" || key === "summary" || key === "quote" || key === "caption" || (typeof value === "string" && value.length > 100)) return "textarea";
    if ((key === "platform" || key === "icon") && typeof value === "string") return "select";
    return "text";
  }

  function fieldOptions(key) {
    if (key === "platform") return ["instagram", "facebook", "youtube"];
    if (key === "icon") return ["fa-solid fa-compass", "fa-solid fa-mountain-sun", "fa-solid fa-heart", "fa-solid fa-water", "fa-solid fa-landmark", "fa-solid fa-binoculars", "fa-solid fa-sun", "fa-solid fa-person-hiking"];
    return [];
  }

  function renderField(key, value) {
    var type = fieldType(key, value);
    var wide = /image|description|summary|quote|caption|link|address/i.test(key) || type === "textarea";
    var groupClass = "field-group" + (wide ? " is-wide" : "");
    if (type === "boolean") {
      return '<div class="' + groupClass + ' is-toggle"><label for="field-' + escapeHtml(key) + '">' + escapeHtml(fieldLabel(key)) + '</label><input id="field-' + escapeHtml(key) + '" data-field="' + escapeHtml(key) + '" type="checkbox"' + (value ? " checked" : "") + '></div>';
    }
    var input;
    if (type === "textarea") {
      input = '<textarea id="field-' + escapeHtml(key) + '" data-field="' + escapeHtml(key) + '" rows="3">' + escapeHtml(value) + '</textarea>';
    } else if (type === "select") {
      input = '<select id="field-' + escapeHtml(key) + '" data-field="' + escapeHtml(key) + '">' + fieldOptions(key).map(function (option) { return '<option value="' + escapeHtml(option) + '"' + (option === value ? " selected" : "") + '>' + escapeHtml(option) + '</option>'; }).join("") + '</select>';
    } else {
      input = '<input id="field-' + escapeHtml(key) + '" data-field="' + escapeHtml(key) + '" type="' + type + '" value="' + escapeHtml(value) + '"' + (type === "number" ? ' step="any"' : "") + '>';
    }
    var imagePreview = key === "image" && value ? '<div class="image-preview"><img src="' + escapeHtml(value) + '" alt="Image preview" onerror="this.closest(\'.image-preview\').hidden=true"></div>' : "";
    return '<div class="' + groupClass + '"><label for="field-' + escapeHtml(key) + '">' + escapeHtml(fieldLabel(key)) + '</label>' + input + imagePreview + '</div>';
  }

  function renderForm(record) {
    var section = activeSection();
    var keys = Object.keys(record);
    if (!section.settings) {
      $("#editor-empty").hide();
      var controls = '<div class="editor-actions"><button class="small-icon-button" type="button" data-move="-1" title="Move up" aria-label="Move up"><i class="fa-solid fa-arrow-up"></i></button><button class="small-icon-button" type="button" data-move="1" title="Move down" aria-label="Move down"><i class="fa-solid fa-arrow-down"></i></button><button class="small-icon-button danger" type="button" id="delete-record" title="Delete item" aria-label="Delete item"><i class="fa-regular fa-trash-can"></i></button></div>';
      $("#record-form").html('<div class="editor-heading"><div><h2>' + escapeHtml(titleFor(record)) + '</h2><p>Changes save to this browser preview automatically</p></div>' + controls + '</div><div class="editor-fields">' + keys.map(function (key) { return renderField(key, record[key]); }).join("") + '</div><div class="editor-footer"><span><i class="fa-solid fa-cloud-arrow-down"></i> Export this section to publish</span><strong>LOCAL PREVIEW</strong></div>').addClass("is-visible");
      return;
    }
    $("#editor-empty").hide();
    $("#record-form").html('<div class="editor-heading"><div><h2>Contact & social links</h2><p>Used across the public website</p></div><div class="editor-actions"><button class="small-icon-button" type="button" id="save-settings" title="Save settings" aria-label="Save settings"><i class="fa-solid fa-check"></i></button></div></div><div class="editor-fields">' + keys.map(function (key) { return renderField(key, record[key]); }).join("") + '</div><div class="editor-footer"><span>Download and replace <strong>settings.json</strong> when ready</span><strong>LOCAL PREVIEW</strong></div>').addClass("is-visible");
  }

  function updateRecordLabels() {
    if (activeSection().settings) return;
    $(".record-item").each(function () {
      var index = Number($(this).data("index"));
      var record = records()[index];
      if (!record) return;
      $(this).find(".record-summary strong").text(titleFor(record));
      $(this).find(".record-summary span").text(subtitleFor(record));
      $(this).find(".record-status").toggleClass("is-hidden", !isVisible(record)).attr("title", isVisible(record) ? "Visible" : "Hidden");
      if (record.image) $(this).find(".record-thumb").html('<img src="' + escapeHtml(record.image) + '" alt="">');
    });
    if (selectedIndex >= 0 && records()[selectedIndex]) $(".editor-heading h2").text(titleFor(records()[selectedIndex]));
    $("#item-count").text(records().length + (records().length === 1 ? " item" : " items"));
  }

  function loadSection(key) {
    activeKey = key;
    loading = true;
    renderNavigation();
    var section = activeSection();
    var draft = readLocal("cg-admin:draft:" + key);
    if (draft !== null) {
      currentData = draft;
      loading = false;
      renderSection();
      return;
    }
    $.ajax({ url: section.file, dataType: "json", cache: false }).done(function (data) {
      currentData = data;
      if (section.settings && Array.isArray(currentData)) currentData = {};
      if (!section.settings && !Array.isArray(currentData)) currentData = [];
      renderSection();
    }).fail(function () {
      currentData = section.settings ? {} : [];
      renderSection();
      toast("Could not load JSON. Open the admin through a local web server.");
    }).always(function () { loading = false; });
  }

  function addRecord() {
    var section = activeSection();
    if (section.settings) {
      toast("Site settings are a single shared record.");
      return;
    }
    var next = Object.assign({}, section.template);
    if (Object.prototype.hasOwnProperty.call(next, "order")) next.order = records().length + 1;
    currentData.push(next);
    var newIndex = currentData.length - 1;
    persist();
    renderSection();
    selectedIndex = newIndex;
    $("#record-list .record-item").removeClass("is-active").eq(selectedIndex).addClass("is-active");
    renderForm(currentData[selectedIndex]);
    toast("Item added. Your browser preview is updated.");
  }

  function deleteRecord() {
    if (selectedIndex < 0 || !window.confirm("Delete this item from the local draft?")) return;
    currentData.splice(selectedIndex, 1);
    selectedIndex = -1;
    persist();
    renderSection();
    toast("Item removed from this draft.");
  }

  function moveRecord(direction) {
    var nextIndex = selectedIndex + direction;
    if (nextIndex < 0 || nextIndex >= records().length) return;
    var list = records();
    var currentOrder = list[selectedIndex].order;
    list[selectedIndex].order = list[nextIndex].order;
    list[nextIndex].order = currentOrder;
    var moving = list.splice(selectedIndex, 1)[0];
    list.splice(nextIndex, 0, moving);
    currentData = list;
    persist();
    renderSection();
    selectedIndex = nextIndex;
    $("#record-list .record-item").eq(selectedIndex).addClass("is-active");
    renderForm(currentData[selectedIndex]);
  }

  function exportData() {
    var blob = new Blob([JSON.stringify(currentData, null, 2) + "\n"], { type: "application/json" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = activeKey === "social" ? "social-media.json" : activeKey + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    toast("JSON exported. Replace the matching file on your host to publish.");
  }

  function importData(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        var section = activeSection();
        if (section.settings ? (!parsed || Array.isArray(parsed) || typeof parsed !== "object") : !Array.isArray(parsed)) {
          throw new Error(section.settings ? "Import a JSON object for settings." : "Import a JSON array for this section.");
        }
        currentData = parsed;
        selectedIndex = -1;
        persist();
        renderSection();
        toast("JSON imported into the local draft.");
      } catch (error) {
        toast(error.message || "That file is not valid JSON.");
      }
      $("#import-json").val("");
    };
    reader.onerror = function () { toast("This file could not be read."); };
    reader.readAsText(file);
  }

  function discardLocal() {
    if (!window.confirm("Discard this section's local draft and preview, then reload the published JSON file?")) return;
    localStorage.removeItem("cg-admin:draft:" + activeKey);
    localStorage.removeItem("cg-preview:" + activeKey);
    loadSection(activeKey);
    toast("Local draft removed. Published JSON reloaded.");
  }

  $(function () {
    renderNavigation();
    loadSection(activeKey);

    $(document).on("click", ".nav-section", function () { loadSection($(this).data("section")); });
    $(document).on("click", ".record-item", function () {
      $(".record-item").removeClass("is-active");
      $(this).addClass("is-active");
      selectedIndex = Number($(this).data("index"));
      renderForm(activeSection().settings ? currentData : records()[selectedIndex]);
    });
    $(document).on("keydown", ".record-item", function (event) {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); $(this).trigger("click"); }
    });
    $("#add-record, #empty-add").on("click", addRecord);
    $("#export-button").on("click", exportData);
    $("#reset-section").on("click", discardLocal);
    $("#delete-record").on("click", deleteRecord);
    $(document).on("click", "[data-move]", function () { moveRecord(Number($(this).data("move"))); });
    $(document).on("click", "#save-settings", function () { persist(); toast("Settings saved to the local preview."); });
    $("#import-json").on("change", function () { if (this.files && this.files[0]) importData(this.files[0]); });

    $(document).on("input change", "[data-field]", function () {
      if (loading) return;
      var key = $(this).data("field");
      var record = activeSection().settings ? currentData : records()[selectedIndex];
      if (!record) return;
      var value = this.type === "checkbox" ? this.checked : this.type === "number" ? Number(this.value) : this.value;
      record[key] = value;
      if (activeSection().settings) currentData = record;
      persist();
      if (key === "image") {
        var preview = $(this).siblings(".image-preview");
        if (value) {
          if (!preview.length) $(this).after('<div class="image-preview"><img alt="Image preview"></div>');
          $(this).siblings(".image-preview").prop("hidden", false).find("img").attr("src", value);
        } else preview.remove();
      }
    });
  });
})(jQuery);
