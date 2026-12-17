(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('is-nav-open')) {
        header.classList.remove('is-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
    document.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('is-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
  window.Site = {
    storage: {
      get: function (key, fallback) {
        try {
          var raw = window.localStorage.getItem(key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch (error) {
          return fallback;
        }
      },
      set: function (key, value) {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch (error) {
          return false;
        }
      }
    },
    toast: function (message) {
      var node = document.getElementById('site-toast');
      if (!node) return;
      node.textContent = message;
      node.classList.add('is-visible');
      window.clearTimeout(window.__siteToastTimer);
      window.__siteToastTimer = window.setTimeout(function () {
        node.classList.remove('is-visible');
      }, 2800);
    }
  };
})();

(function () {
  'use strict';
  // Trips search and difficulty filters
  var tripGrid = document.getElementById('trip-grid');
  if (tripGrid) {
    var cards = Array.from(tripGrid.querySelectorAll('.trip-card'));
    var search = document.getElementById('trip-search');
    var count = document.getElementById('trip-count');
    var empty = document.getElementById('trip-empty');
    var filterButtons = Array.from(document.querySelectorAll('[data-difficulty-filter]'));
    var state = { query: '', difficulty: 'All' };
    function applyTrips() {
      var visible = 0;
      cards.forEach(function (card) {
        var matchDifficulty = state.difficulty === 'All' || card.dataset.difficulty === state.difficulty;
        var matchQuery = !state.query || card.dataset.search.indexOf(state.query) !== -1;
        var show = matchDifficulty && matchQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });
      count.textContent = 'Showing ' + visible + ' of ' + cards.length + ' trips';
      empty.hidden = visible !== 0;
      tripGrid.hidden = visible === 0;
    }
    search.addEventListener('input', function () {
      state.query = search.value.trim().toLowerCase();
      applyTrips();
    });
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        state.difficulty = button.dataset.difficultyFilter;
        filterButtons.forEach(function (item) { item.setAttribute('aria-pressed', String(item === button)); });
        applyTrips();
      });
    });
    var reset = document.querySelector('[data-reset-trips]');
    if (reset) reset.addEventListener('click', function () {
      state = { query: '', difficulty: 'All' };
      search.value = '';
      filterButtons.forEach(function (item) { item.setAttribute('aria-pressed', String(item.dataset.difficultyFilter === 'All')); });
      applyTrips();
      search.focus();
    });
    applyTrips();
  }

  // Trip booking form
  var form = document.getElementById('booking-form');
  if (form) {
    var tripId = form.dataset.tripId;
    var tripName = form.dataset.tripName;
    var basePrice = Number(form.dataset.price);
    var guestOutput = document.getElementById('guest-count');
    var totalNode = document.getElementById('booking-total');
    var summaryGuests = document.getElementById('summary-guests');
    var summaryExtras = document.getElementById('summary-extras');
    var summaryDeparture = document.getElementById('summary-departure');
    var departure = document.getElementById('booking-departure');
    var confirmation = document.getElementById('booking-confirmation');
    var guests = 1;
    function selectedExtras() {
      return Array.from(form.querySelectorAll('[data-extra]:checked')).map(function (box) {
        return { name: box.value, price: Number(box.dataset.price) };
      });
    }
    function updateBooking() {
      var extras = selectedExtras();
      var extraTotal = extras.reduce(function (sum, item) { return sum + item.price; }, 0);
      var total = (basePrice + extraTotal) * guests;
      guestOutput.textContent = String(guests);
      summaryGuests.textContent = String(guests);
      totalNode.textContent = '$' + total;
      summaryExtras.textContent = extras.length ? extras.map(function (item) { return item.name; }).join(', ') : 'None';
      summaryDeparture.textContent = departure.value;
    }
    form.querySelectorAll('[data-guest-dec]').forEach(function (button) {
      button.addEventListener('click', function () { guests = Math.max(1, guests - 1); updateBooking(); });
    });
    form.querySelectorAll('[data-guest-inc]').forEach(function (button) {
      button.addEventListener('click', function () { guests = Math.min(8, guests + 1); updateBooking(); });
    });
    form.querySelectorAll('[data-extra]').forEach(function (box) { box.addEventListener('change', updateBooking); });
    departure.addEventListener('change', updateBooking);
    function showConfirmation(booking) {
      confirmation.hidden = false;
      confirmation.innerHTML = '<h2>Places held: ' + booking.reference + '</h2>' +
        '<p><strong>' + booking.name + '</strong>, we have held ' + booking.guests + ' place' + (booking.guests === 1 ? '' : 's') + ' on the <strong>' + tripName + '</strong> departing <strong>' + booking.departure + '</strong>.</p>' +
        '<p>Total hold value: <strong>$' + booking.total + '</strong>. Extras: ' + (booking.extras.length ? booking.extras.join(', ') : 'None') + '. We will email the kit list and meeting details to ' + booking.email + '.</p>';
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var extras = selectedExtras();
      var booking = {
        reference: 'TT-' + tripId.slice(0, 3).toUpperCase() + '-' + (1000 + guests * 37 + extras.length * 11),
        name: form.querySelector('#booking-name').value.trim(),
        email: form.querySelector('#booking-email').value.trim(),
        departure: departure.value,
        guests: guests,
        extras: extras.map(function (item) { return item.name; }),
        total: Number(totalNode.textContent.replace('$', ''))
      };
      Site.storage.set('tt-booking-' + tripId, booking);
      showConfirmation(booking);
      document.getElementById('booking-status').textContent = 'Places held. A confirmation reference is shown below.';
      Site.toast('Places held on ' + tripName);
      confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    updateBooking();
    var saved = Site.storage.get('tt-booking-' + tripId, null);
    if (saved && saved.reference) showConfirmation(saved);
  }

  // Packing checklist
  var packCard = document.getElementById('packing-card');
  if (packCard) {
    var boxes = Array.from(packCard.querySelectorAll('[data-pack-id]'));
    var statusNode = document.getElementById('pack-status');
    var bar = document.getElementById('pack-progress');
    var key = 'tt-packing';
    function readPacked() {
      var value = Site.storage.get(key, []);
      return Array.isArray(value) ? value : [];
    }
    function updatePacking() {
      var checked = boxes.filter(function (box) { return box.checked; });
      statusNode.textContent = checked.length + ' / ' + boxes.length + ' packed';
      bar.style.width = Math.round((checked.length / boxes.length) * 100) + '%';
    }
    function savePacking() {
      Site.storage.set(key, boxes.filter(function (box) { return box.checked; }).map(function (box) { return box.dataset.packId; }));
      updatePacking();
    }
    var stored = readPacked();
    boxes.forEach(function (box) {
      box.checked = stored.indexOf(box.dataset.packId) !== -1;
      box.addEventListener('change', savePacking);
    });
    var resetPack = packCard.querySelector('[data-reset-pack]');
    if (resetPack) resetPack.addEventListener('click', function () {
      boxes.forEach(function (box) { box.checked = false; });
      Site.storage.set(key, []);
      updatePacking();
      Site.toast('Checklist cleared');
    });
    updatePacking();
  }
})();
