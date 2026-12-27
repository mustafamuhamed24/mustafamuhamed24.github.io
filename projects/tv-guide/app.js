/* TV Guide demo – plain JavaScript, no dependencies. */
(function () {
  "use strict";

  var MIN = 60 * 1000;
  var HOUR = 60;

  var channels = [
    { num: 101, name: "Nasr News", cat: "News", color: "#1d5bb8", initials: "NN" },
    { num: 104, name: "Cairo 24", cat: "News", color: "#0b6b5f", initials: "C24" },
    { num: 201, name: "Sport One", cat: "Sports", color: "#b42318", initials: "S1" },
    { num: 204, name: "Arena HD", cat: "Sports", color: "#8a4b0f", initials: "AR" },
    { num: 301, name: "Cinema Prime", cat: "Movies", color: "#4b3fa6", initials: "CP" },
    { num: 305, name: "Screen Two", cat: "Movies", color: "#7a2e6b", initials: "S2" },
    { num: 401, name: "Kids Club", cat: "Kids", color: "#c26400", initials: "KC" },
    { num: 501, name: "Explore", cat: "Documentary", color: "#1f6b4a", initials: "EX" }
  ];

  var titles = {
    News: ["News at Nine", "Cairo Today", "World Report", "Market Watch", "The Briefing", "Night Bulletin"],
    Sports: ["Premier League Live", "Match of the Day", "Cairo Derby", "Athletics Weekly", "Inside the Club", "Goals of the Week"],
    Movies: ["The Long Road", "Cairo Nights", "Last Train North", "The Quiet Hours", "Salt and Sand", "A Room in Alexandria"],
    Kids: ["Cartoon Club", "Little Explorers", "Story Time", "Art Corner", "Animal Friends", "Puzzle Hour"],
    Documentary: ["Nile: A River's Story", "Cities of Salt", "The Deep Sea", "Desert Roads", "Hands and Machines", "Old Cairo"]
  };

  var descriptions = {
    News: "Live reports and analysis from Cairo and the region, with the stories shaping the day.",
    Sports: "Full coverage with commentary, replays and post-match reaction from the studio.",
    Movies: "Feature film. Scheduled with a short break at the halfway point.",
    Kids: "Family programming for younger viewers, with songs, stories and simple activities.",
    Documentary: "A documentary exploring the people and places behind the story."
  };

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function floorTo(date, minutes) {
    var ms = minutes * MIN;
    return new Date(Math.floor(date.getTime() / ms) * ms);
  }

  var windowStart = floorTo(new Date(Date.now() - 120 * MIN), 30);
  var windowEnd = new Date(windowStart.getTime() + 10 * HOUR * MIN);

  var durations = [30, 30, 60, 60, 60, 90, 120];

  channels.forEach(function (channel, index) {
    var rng = mulberry32(1013 + index * 977);
    var cursor = windowStart.getTime();
    var pool = titles[channel.cat];
    var pick = 0;
    channel.programs = [];

    while (cursor < windowEnd.getTime()) {
      var length = durations[Math.floor(rng() * durations.length)];
      var start = new Date(cursor);
      var end = new Date(Math.min(cursor + length * MIN, windowEnd.getTime()));

      channel.programs.push({
        channel: channel,
        title: pool[pick % pool.length],
        start: start,
        end: end,
        desc: descriptions[channel.cat],
        reminded: false
      });

      pick += 1;
      cursor = end.getTime();
    }
  });

  var state = {
    cat: "All",
    query: "",
    pxPerMin: 4,
    focused: null,
    selected: null
  };

  var el = {
    cats: document.getElementById("cats"),
    search: document.getElementById("search"),
    guideChannels: document.getElementById("guide-channels"),
    rows: document.getElementById("rows"),
    ruler: document.getElementById("ruler"),
    scroll: document.getElementById("guide-scroll"),
    nowLine: document.getElementById("now-line"),
    clock: document.getElementById("clock"),
    detail: document.getElementById("detail"),
    detailMeta: document.getElementById("detail-meta"),
    detailTitle: document.getElementById("detail-title"),
    detailDesc: document.getElementById("detail-desc"),
    detailRemind: document.getElementById("detail-remind")
  };

  var categories = ["All", "News", "Sports", "Movies", "Kids", "Documentary"];

  function timeLabel(date) {
    return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function visibleChannels() {
    var q = state.query.trim().toLowerCase();

    return channels.filter(function (channel) {
      if (state.cat !== "All" && channel.cat !== state.cat) return false;
      if (!q) return true;
      if (channel.name.toLowerCase().indexOf(q) !== -1) return true;
      return channel.programs.some(function (program) {
        return program.title.toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function matchesQuery(channel, program) {
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    if (channel.name.toLowerCase().indexOf(q) !== -1) return true;
    return program.title.toLowerCase().indexOf(q) !== -1;
  }

  function renderCategories() {
    el.cats.innerHTML = "";
    categories.forEach(function (cat) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "cat";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", cat === state.cat ? "true" : "false");
      button.textContent = cat;
      button.addEventListener("click", function () {
        state.cat = cat;
        state.focused = null;
        render();
      });
      el.cats.appendChild(button);
    });
  }

  function renderRuler() {
    el.ruler.innerHTML = "";
    var totalMinutes = (windowEnd - windowStart) / MIN;
    el.ruler.style.width = totalMinutes * state.pxPerMin + "px";

    for (var m = 0; m < totalMinutes; m += 60) {
      var tick = document.createElement("div");
      tick.className = "tick";
      tick.style.left = m * state.pxPerMin + "px";
      tick.textContent = timeLabel(new Date(windowStart.getTime() + m * MIN));
      el.ruler.appendChild(tick);
    }
  }

  function renderGuide() {
    var list = visibleChannels();
    var now = Date.now();
    var totalMinutes = (windowEnd - windowStart) / MIN;
    var width = totalMinutes * state.pxPerMin;

    el.guideChannels.innerHTML = '<div class="ch-head">Channels</div>';
    el.rows.innerHTML = "";

    list.forEach(function (channel, rowIndex) {
      var chRow = document.createElement("div");
      chRow.className = "ch-row";
      chRow.innerHTML =
        '<span class="ch-num">' + channel.num + "</span>" +
        '<span class="ch-logo" style="background:' + channel.color + '">' + channel.initials + "</span>" +
        '<span class="ch-name">' + channel.name + "</span>";
      el.guideChannels.appendChild(chRow);

      var row = document.createElement("div");
      row.className = "row";
      row.style.width = width + "px";

      channel.programs.forEach(function (program, programIndex) {
        var startMin = (program.start - windowStart) / MIN;
        var endMin = (program.end - windowStart) / MIN;
        var live = program.start.getTime() <= now && program.end.getTime() > now;
        var dim = !matchesQuery(channel, program);

        var block = document.createElement("button");
        block.type = "button";
        block.className = "program" + (live ? " is-live" : "") + (dim ? " is-dim" : "") +
          (program.reminded ? " is-reminded" : "");
        block.style.left = startMin * state.pxPerMin + "px";
        block.style.width = Math.max((endMin - startMin) * state.pxPerMin - 6, 44) + "px";
        block.dataset.row = String(rowIndex);
        block.dataset.index = String(programIndex);
        block.setAttribute("aria-label", channel.name + ", " + program.title + ", " +
          timeLabel(program.start) + " to " + timeLabel(program.end));

        if (state.focused && state.focused.row === rowIndex && state.focused.index === programIndex) {
          block.classList.add("is-focused");
        }

        block.innerHTML =
          '<span class="program-title">' + program.title + "</span>" +
          '<span class="program-time">' + timeLabel(program.start) + " – " + timeLabel(program.end) + "</span>";

        block.addEventListener("click", function () {
          state.focused = { row: rowIndex, index: programIndex };
          select(program);
          highlight();
        });

        row.appendChild(block);
      });

      el.rows.appendChild(row);
    });

    positionNowLine();
  }

  function positionNowLine() {
    var now = Date.now();
    var minutes = (now - windowStart.getTime()) / MIN;
    var totalMinutes = (windowEnd - windowStart) / MIN;
    var left = Math.max(0, Math.min(minutes, totalMinutes)) * state.pxPerMin;
    el.nowLine.style.left = left + "px";
    el.nowLine.style.height = el.rows.offsetHeight + 38 + "px";
    el.clock.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function highlight() {
    var blocks = el.rows.querySelectorAll(".program");
    Array.prototype.forEach.call(blocks, function (block) {
      block.classList.remove("is-focused");
    });

    if (!state.focused) return;

    var target = el.rows.querySelector(
      '.program[data-row="' + state.focused.row + '"][data-index="' + state.focused.index + '"]'
    );

    if (target) {
      target.classList.add("is-focused");
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  function select(program) {
    state.selected = program;
    el.detail.hidden = false;
    el.detailMeta.textContent =
      program.channel.name + " · " + timeLabel(program.start) + " – " + timeLabel(program.end);
    el.detailTitle.textContent = program.title;
    el.detailDesc.textContent = program.desc;
    updateRemindButton();
  }

  function updateRemindButton() {
    var on = state.selected && state.selected.reminded;
    el.detailRemind.textContent = on ? "Reminder set" : "Set reminder";
    el.detailRemind.classList.toggle("is-on", Boolean(on));
  }

  function programAt(list, rowIndex, targetTime) {
    var channel = list[rowIndex];
    if (!channel) return null;
    var best = 0;
    var bestDiff = Infinity;

    channel.programs.forEach(function (program, index) {
      var diff = Math.abs(program.start.getTime() - targetTime);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = index;
      }
    });

    return { row: rowIndex, index: best };
  }

  function currentFocusProgram(list) {
    if (!state.focused) return null;
    var channel = list[state.focused.row];
    if (!channel) return null;
    return channel.programs[state.focused.index] || null;
  }

  function moveFocus(direction) {
    var list = visibleChannels();
    if (!list.length) return;

    if (!state.focused) {
      var start = programAt(list, 0, Date.now());
      state.focused = start;
      var program = currentFocusProgram(list);
      if (program) select(program);
      highlight();
      return;
    }

    var current = currentFocusProgram(list);
    var row = state.focused.row;
    var index = state.focused.index;

    if (direction === "left" && index > 0) {
      state.focused = { row: row, index: index - 1 };
    } else if (direction === "right" && index < list[row].programs.length - 1) {
      state.focused = { row: row, index: index + 1 };
    } else if (direction === "up" && row > 0) {
      state.focused = programAt(list, row - 1, current ? current.start.getTime() : Date.now());
    } else if (direction === "down" && row < list.length - 1) {
      state.focused = programAt(list, row + 1, current ? current.start.getTime() : Date.now());
    }

    var next = currentFocusProgram(list);
    if (next) select(next);
    highlight();
  }

  function render() {
    state.pxPerMin = window.innerWidth < 760 ? 2.6 : 4;
    renderCategories();
    renderRuler();
    renderGuide();
  }

  el.search.addEventListener("input", function () {
    state.query = el.search.value;
    state.focused = null;
    renderGuide();
  });

  el.detailRemind.addEventListener("click", function () {
    if (!state.selected) return;
    state.selected.reminded = !state.selected.reminded;
    updateRemindButton();

    var block = el.rows.querySelector(
      '.program[data-row="' + state.focused.row + '"][data-index="' + state.focused.index + '"]'
    );
    if (block) block.classList.toggle("is-reminded", state.selected.reminded);
  });

  document.addEventListener("keydown", function (event) {
    var keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (keys.indexOf(event.key) !== -1) {
      if (event.target.tagName === "INPUT") return;
      event.preventDefault();
      moveFocus(
        { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" }[event.key]
      );
    }
  });

  window.addEventListener("resize", function () {
    window.clearTimeout(window.__tvResize);
    window.__tvResize = window.setTimeout(render, 200);
  });

  render();

  window.setInterval(function () {
    positionNowLine();
    var blocks = el.rows.querySelectorAll(".program");
    Array.prototype.forEach.call(blocks, function (block) {
      var rowIndex = Number(block.dataset.row);
      var index = Number(block.dataset.index);
      var list = visibleChannels();
      var channel = list[rowIndex];
      if (!channel) return;
      var program = channel.programs[index];
      if (!program) return;
      var now = Date.now();
      block.classList.toggle("is-live", program.start.getTime() <= now && program.end.getTime() > now);
    });
  }, 30000);
})();
