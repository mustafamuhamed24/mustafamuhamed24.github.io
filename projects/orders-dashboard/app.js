/* Orders Dashboard demo — plain JavaScript, no dependencies. */
(function () {
  "use strict";

  var MIN = 60 * 1000;
  var now = Date.now();

  function ago(minutes) {
    return new Date(now - minutes * MIN);
  }

  var orders = [
    {
      id: "OD-2481",
      customer: "Nour El-Sayed",
      city: "Alexandria",
      channel: "App",
      status: "new",
      placed: ago(12),
      items: [
        { name: "Wireless keyboard", qty: 1, price: 950 },
        { name: "USB-C hub", qty: 1, price: 640 }
      ]
    },
    {
      id: "OD-2478",
      customer: "Omar Fathy",
      city: "Cairo",
      channel: "Web",
      status: "new",
      placed: ago(26),
      items: [
        { name: "27-inch monitor", qty: 1, price: 7900 },
        { name: "Monitor arm", qty: 1, price: 1250 }
      ]
    },
    {
      id: "OD-2475",
      customer: "Hana Mostafa",
      city: "Giza",
      channel: "App",
      status: "packing",
      placed: ago(48),
      items: [
        { name: "Noise-cancelling headphones", qty: 1, price: 4300 }
      ]
    },
    {
      id: "OD-2471",
      customer: "Youssef Adel",
      city: "Alexandria",
      channel: "Store",
      status: "packing",
      placed: ago(74),
      items: [
        { name: "Laptop stand", qty: 2, price: 380 },
        { name: "Desk mat", qty: 1, price: 290 }
      ]
    },
    {
      id: "OD-2466",
      customer: "Mariam Hassan",
      city: "Mansoura",
      channel: "Web",
      status: "shipped",
      placed: ago(140),
      items: [
        { name: "Mechanical keyboard", qty: 1, price: 2100 },
        { name: "Keycap set", qty: 1, price: 540 }
      ]
    },
    {
      id: "OD-2462",
      customer: "Karim Nabil",
      city: "Cairo",
      channel: "App",
      status: "shipped",
      placed: ago(190),
      items: [
        { name: "Portable SSD 1TB", qty: 1, price: 3200 }
      ]
    },
    {
      id: "OD-2459",
      customer: "Dina Samir",
      city: "Tanta",
      channel: "Web",
      status: "delivered",
      placed: ago(260),
      items: [
        { name: "Webcam 1080p", qty: 1, price: 1450 },
        { name: "Ring light", qty: 1, price: 620 }
      ]
    },
    {
      id: "OD-2455",
      customer: "Ahmed Zaki",
      city: "Alexandria",
      channel: "Store",
      status: "delivered",
      placed: ago(320),
      items: [
        { name: "Wireless mouse", qty: 2, price: 450 }
      ]
    },
    {
      id: "OD-2451",
      customer: "Salma Ibrahim",
      city: "Cairo",
      channel: "App",
      status: "delivered",
      placed: ago(410),
      items: [
        { name: "Tablet stand", qty: 1, price: 330 },
        { name: "Cable organiser", qty: 1, price: 180 }
      ]
    },
    {
      id: "OD-2448",
      customer: "Tarek Mansour",
      city: "Aswan",
      channel: "Web",
      status: "shipped",
      placed: ago(500),
      items: [
        { name: "Smart plug (4 pack)", qty: 1, price: 890 }
      ]
    },
    {
      id: "OD-2444",
      customer: "Layla Farouk",
      city: "Giza",
      channel: "App",
      status: "new",
      placed: ago(58),
      items: [
        { name: "Bluetooth speaker", qty: 1, price: 1750 }
      ]
    }
  ];

  var state = { query: "", channel: "all", status: "all", sort: "newest", selectedId: null };

  var el = {
    rows: document.getElementById("rows"),
    empty: document.getElementById("empty"),
    search: document.getElementById("search"),
    channel: document.getElementById("channel"),
    sort: document.getElementById("sort"),
    chips: Array.prototype.slice.call(document.querySelectorAll(".chip")),
    drawer: document.getElementById("drawer"),
    backdrop: document.getElementById("backdrop"),
    drawerTitle: document.getElementById("drawer-title"),
    drawerSub: document.getElementById("drawer-sub"),
    drawerMeta: document.getElementById("drawer-meta"),
    drawerItems: document.getElementById("drawer-items"),
    drawerTotal: document.getElementById("drawer-total"),
    drawerActions: document.getElementById("drawer-actions"),
    drawerClose: document.getElementById("drawer-close"),
    toast: document.getElementById("toast")
  };

  var statusOrder = { new: 0, packing: 1, shipped: 2, delivered: 3 };
  var statusLabel = { new: "New", packing: "Packing", shipped: "Shipped", delivered: "Delivered" };

  function total(order) {
    return order.items.reduce(function (sum, item) { return sum + item.qty * item.price; }, 0);
  }

  function money(value) {
    return "EGP " + value.toLocaleString("en-GB");
  }

  function clock(date) {
    return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function agoLabel(date) {
    var mins = Math.max(0, Math.round((Date.now() - date.getTime()) / MIN));
    if (mins < 60) return mins + "m ago";
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return m ? h + "h " + m + "m ago" : h + "h ago";
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function itemSummary(order) {
    var first = order.items[0];
    var count = order.items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    var label = first.name + (first.qty > 1 ? " ×" + first.qty : "");
    var extra = count - first.qty;
    return extra > 0 ? label + " +" + extra + " more" : label;
  }

  function visibleOrders() {
    var q = state.query.trim().toLowerCase();

    var list = orders.filter(function (order) {
      if (state.channel !== "all" && order.channel !== state.channel) return false;
      if (state.status !== "all" && order.status !== state.status) return false;
      if (!q) return true;
      if (order.id.toLowerCase().indexOf(q) !== -1) return true;
      if (order.customer.toLowerCase().indexOf(q) !== -1) return true;
      return order.items.some(function (item) { return item.name.toLowerCase().indexOf(q) !== -1; });
    });

    list.sort(function (a, b) {
      if (state.sort === "value") return total(b) - total(a);
      if (state.sort === "status") return statusOrder[b.status] - statusOrder[a.status] || b.placed - a.placed;
      return b.placed - a.placed;
    });

    return list;
  }

  function renderStats() {
    var counts = { new: 0, packing: 0, shipped: 0, delivered: 0 };
    orders.forEach(function (order) { counts[order.status] += 1; });

    var revenue = orders.reduce(function (sum, order) { return sum + total(order); }, 0);

    document.getElementById("stat-new").textContent = counts.new;
    document.getElementById("stat-packing").textContent = counts.packing;
    document.getElementById("stat-shipped").textContent = counts.shipped;
    document.getElementById("stat-revenue").textContent = money(revenue);
    document.getElementById("stat-avg").textContent = money(Math.round(revenue / orders.length));

    document.getElementById("count-all").textContent = orders.length;
    document.getElementById("count-new").textContent = counts.new;
    document.getElementById("count-packing").textContent = counts.packing;
    document.getElementById("count-shipped").textContent = counts.shipped;
    document.getElementById("count-delivered").textContent = counts.delivered;
  }

  function renderRows() {
    var list = visibleOrders();
    el.rows.innerHTML = "";

    list.forEach(function (order) {
      var tr = document.createElement("tr");
      tr.dataset.id = order.id;
      tr.tabIndex = 0;
      tr.setAttribute("role", "button");
      tr.setAttribute("aria-label", "Open order " + order.id + " for " + order.customer);
      if (order.id === state.selectedId) tr.classList.add("is-selected");

      tr.innerHTML =
        '<td class="t-id" data-label="Order">' + escapeHtml(order.id) + "</td>" +
        '<td class="t-subject-cell" data-label="Customer"><span class="t-subject">' + escapeHtml(order.customer) +
        "<small>" + escapeHtml(order.city) + "</small></span></td>" +
        '<td class="t-items" data-label="Items">' + escapeHtml(itemSummary(order)) + "</td>" +
        '<td class="channel" data-label="Channel"><b>' + escapeHtml(order.channel) + "</b></td>" +
        '<td class="t-total" data-label="Total">' + escapeHtml(money(total(order))) + "</td>" +
        '<td data-label="Status"><span class="badge status-' + order.status + '">' + statusLabel[order.status] + "</span></td>" +
        '<td data-label="Placed">' + escapeHtml(agoLabel(order.placed)) + "</td>";

      tr.addEventListener("click", function () { openOrder(order.id); });
      tr.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openOrder(order.id);
        }
      });

      el.rows.appendChild(tr);
    });

    el.empty.hidden = list.length > 0;
  }

  function render() {
    renderStats();
    renderRows();
  }

  function openOrder(id) {
    var order = orders.filter(function (o) { return o.id === id; })[0];
    if (!order) return;

    state.selectedId = id;

    el.drawerTitle.textContent = order.customer;
    el.drawerSub.textContent = order.id + " · " + order.channel + " · placed " + clock(order.placed);

    el.drawerMeta.innerHTML =
      "<div><dt>Status</dt><dd>" + statusLabel[order.status] + "</dd></div>" +
      "<div><dt>Placed</dt><dd>" + agoLabel(order.placed) + "</dd></div>" +
      "<div><dt>Channel</dt><dd>" + escapeHtml(order.channel) + "</dd></div>" +
      "<div><dt>City</dt><dd>" + escapeHtml(order.city) + "</dd></div>";

    el.drawerItems.innerHTML = order.items
      .map(function (item) {
        return "<li><span>" + escapeHtml(item.name) + " ×" + item.qty + "</span><b>" +
          escapeHtml(money(item.qty * item.price)) + "</b></li>";
      })
      .join("");

    el.drawerTotal.textContent = "Total " + money(total(order));

    renderActions(order);
    el.drawer.classList.add("is-open");
    el.drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    el.backdrop.hidden = false;
    el.drawerClose.focus();
    renderRows();
  }

  function renderActions(order) {
    var parts = [];

    if (order.status === "new") {
      parts.push('<button class="btn btn-primary" type="button" data-action="packing">Mark packed</button>');
    } else if (order.status === "packing") {
      parts.push('<button class="btn btn-primary" type="button" data-action="shipped">Mark shipped</button>');
    } else if (order.status === "shipped") {
      parts.push('<button class="btn btn-primary" type="button" data-action="delivered">Mark delivered</button>');
    } else {
      parts.push('<button class="btn" type="button" data-action="new">Move back to new</button>');
    }

    if (order.status !== "new") {
      parts.push('<button class="btn" type="button" data-action="new">Reset to new</button>');
    }

    el.drawerActions.innerHTML = parts.join("");
  }

  function closeDrawer() {
    el.drawer.classList.remove("is-open");
    el.drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    el.backdrop.hidden = true;
    state.selectedId = null;
    renderRows();
  }

  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(function () {
      el.toast.classList.remove("show");
    }, 2200);
  }

  el.drawerActions.addEventListener("click", function (event) {
    var button = event.target.closest("[data-action]");
    if (!button) return;

    var order = orders.filter(function (o) { return o.id === state.selectedId; })[0];
    if (!order) return;

    var action = button.dataset.action;
    if (action === "packing") order.status = "packing";
    if (action === "shipped") order.status = "shipped";
    if (action === "delivered") order.status = "delivered";
    if (action === "new") order.status = "new";

    toast(order.id + " → " + statusLabel[order.status]);
    render();
    openOrder(order.id);
  });

  el.drawerClose.addEventListener("click", closeDrawer);
  el.backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && document.body.classList.contains("drawer-open")) closeDrawer();
  });

  el.search.addEventListener("input", function () {
    state.query = el.search.value;
    renderRows();
  });

  el.channel.addEventListener("change", function () {
    state.channel = el.channel.value;
    renderRows();
  });

  el.sort.addEventListener("change", function () {
    state.sort = el.sort.value;
    renderRows();
  });

  el.chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.status = chip.dataset.status;
      el.chips.forEach(function (other) {
        other.setAttribute("aria-pressed", other === chip ? "true" : "false");
      });
      renderRows();
    });
  });

  render();
})();
