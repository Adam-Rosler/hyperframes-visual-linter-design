(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var playButton = document.getElementById("play-button");
  var replayButton = document.getElementById("replay-button");
  var copyButton = document.getElementById("copy-button");
  var scrubber = document.getElementById("scrubber");
  var timeOutput = document.getElementById("time-output");
  var label = document.getElementById("recipe-label");
  var title = document.getElementById("recipe-title");
  var description = document.getElementById("recipe-description");
  var pattern = document.getElementById("recipe-pattern");
  var timing = document.getElementById("recipe-timing");
  var code = document.getElementById("recipe-code");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var timeline = null;
  var activeId = "type";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var demos = {
    type: {
      label: "RECIPE 01",
      title: "Transcript-led kinetic type",
      description:
        "The words enter at narration timestamps. Travel distance decays across the phrase, so the move settles instead of repeating one preset six times.",
      pattern: "Per-word reveal + drawn rule",
      timing: "0.32-0.48s moves, explicit word starts",
      markup:
        '<div class="scene type-scene">' +
        '<div class="stage-grid"></div>' +
        '<div class="stage-kicker">WORD TIMINGS / 60 FPS</div>' +
        '<div class="type-copy" aria-label="Anything a browser can render can become motion">' +
        '<span class="word">Anything</span>' +
        '<span class="word">a</span>' +
        '<span class="word accent">browser</span>' +
        '<span class="word">can</span>' +
        '<span class="word">render</span>' +
        '<span class="word">can</span>' +
        '<span class="word">move.</span>' +
        "</div>" +
        '<div class="type-rule"></div>' +
        '<div class="type-note">IMPORTANCE SETS ORDER<br />DISTANCE DECAYS 72 -&gt; 10PX</div>' +
        '<div class="type-index" aria-hidden="true">01</div>' +
        "</div>",
      code:
        'const tl = gsap.timeline({ paused: true });\n' +
        'const starts = [0.12, 0.30, 0.42, 0.73, 0.86, 1.12, 1.28];\n' +
        'const travel = [72, 54, 42, 30, 22, 15, 10];\n\n' +
        'words.forEach((word, i) => {\n' +
        '  tl.fromTo(\n' +
        '    word,\n' +
        '    { x: travel[i], y: 14, opacity: 0 },\n' +
        '    {\n' +
        '      x: 0,\n' +
        '      y: 0,\n' +
        '      opacity: 1,\n' +
        '      duration: i === 2 ? 0.48 : 0.34,\n' +
        '      ease: i === 2 ? "back.out(1.25)" : "power3.out"\n' +
        '    },\n' +
        '    starts[i]\n' +
        '  );\n' +
        '});\n\n' +
        'tl.fromTo(\n' +
        '  ".type-rule",\n' +
        '  { scaleX: 0 },\n' +
        '  { scaleX: 1, duration: 0.52, ease: "expo.out" },\n' +
        '  0.78\n' +
        ');',
      build: function () {
        var words = stage.querySelectorAll(".word");
        var starts = [0.12, 0.3, 0.42, 0.73, 0.86, 1.12, 1.28];
        var travel = [72, 54, 42, 30, 22, 15, 10];
        var tl = gsap.timeline({ paused: true });

        Array.prototype.forEach.call(words, function (word, index) {
          tl.fromTo(
            word,
            { x: travel[index], y: 14, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: index === 2 ? 0.48 : 0.34,
              ease: index === 2 ? "back.out(1.25)" : "power3.out"
            },
            starts[index]
          );
        });

        tl.fromTo(
          ".type-rule",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.52, ease: "expo.out" },
          0.78
        );
        tl.fromTo(
          ".type-note",
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" },
          1.1
        );
        tl.fromTo(
          ".type-index",
          { x: -20, opacity: 0 },
          { x: 0, opacity: 0.18, duration: 0.7, ease: "sine.out" },
          0.2
        );
        return tl;
      }
    },
    route: {
      label: "RECIPE 02",
      title: "Draw the mechanism",
      description:
        "The route appears before the tokens move. The counter changes when the flow reaches the saved-work tray, so timing carries the explanation.",
      pattern: "SVG line draw + object flow + counter",
      timing: "0.75s route, 0.10s token stagger",
      markup:
        '<div class="scene route-scene">' +
        '<div class="stage-grid"></div>' +
        '<div class="stage-kicker">MECHANISM / SAVED WORK</div>' +
        '<div class="route-source"><span>NEW TOKEN</span><strong>PRINT</strong></div>' +
        '<svg class="route-svg" viewBox="0 0 360 420" aria-hidden="true">' +
        '<path class="route-path-ghost" d="M 72 112 C 126 124, 135 276, 272 310" />' +
        '<path class="route-path" d="M 72 112 C 126 124, 135 276, 272 310" />' +
        "</svg>" +
        '<div class="route-token">T1</div>' +
        '<div class="route-token">T2</div>' +
        '<div class="route-token">T3</div>' +
        '<div class="route-cache"><span>PRIOR WORK</span><strong>SAVED</strong></div>' +
        '<div class="route-cost"><strong id="route-cost-value">3x</strong><span>REPEATED<br />WORK</span></div>' +
        "</div>",
      code:
        'const tl = gsap.timeline({ paused: true });\n' +
        'const length = path.getTotalLength();\n\n' +
        'gsap.set(path, {\n' +
        '  strokeDasharray: length,\n' +
        '  strokeDashoffset: length\n' +
        '});\n\n' +
        'tl.to(path, {\n' +
        '  strokeDashoffset: 0,\n' +
        '  duration: 0.75,\n' +
        '  ease: "power2.out"\n' +
        '}, 0.16);\n\n' +
        'tokens.forEach((token, i) => {\n' +
        '  tl.fromTo(\n' +
        '    token,\n' +
        '    { x: 0, y: 0, opacity: 0, scale: 0.7 },\n' +
        '    { x: 204, y: 188, opacity: 1, scale: 1,\n' +
        '      duration: 0.82, ease: "power2.inOut" },\n' +
        '    0.42 + i * 0.10\n' +
        '  );\n' +
        '});\n\n' +
        'tl.to(cost, {\n' +
        '  value: 1,\n' +
        '  duration: 0.55,\n' +
        '  ease: "power3.out",\n' +
        '  onUpdate: () => output.textContent = cost.value.toFixed(1) + "x"\n' +
        '}, 1.05);',
      build: function () {
        var tl = gsap.timeline({ paused: true });
        var path = stage.querySelector(".route-path");
        var tokens = stage.querySelectorAll(".route-token");
        var cache = stage.querySelector(".route-cache");
        var output = stage.querySelector("#route-cost-value");
        var cost = { value: 3 };
        var length = path.getTotalLength();

        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length
        });

        tl.fromTo(
          ".route-source",
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.36, ease: "power3.out" },
          0.12
        );
        tl.to(
          path,
          { strokeDashoffset: 0, duration: 0.75, ease: "power2.out" },
          0.16
        );
        tl.fromTo(
          cache,
          { scale: 0.9, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(1.2)" },
          0.68
        );

        Array.prototype.forEach.call(tokens, function (token, index) {
          tl.fromTo(
            token,
            { x: 0, y: 0, opacity: 0, scale: 0.7 },
            {
              x: 204,
              y: 188,
              opacity: 1,
              scale: 1,
              duration: 0.82,
              ease: "power2.inOut"
            },
            0.42 + index * 0.1
          );
        });

        tl.to(
          cost,
          {
            value: 1,
            duration: 0.55,
            ease: "power3.out",
            onUpdate: function () {
              output.textContent = cost.value.toFixed(1) + "x";
            }
          },
          1.05
        );
        tl.to(
          cache,
          {
            boxShadow: "0 0 42px rgba(46, 108, 255, 0.42)",
            duration: 0.28,
            yoyo: true,
            repeat: 1,
            ease: "sine.inOut"
          },
          1.18
        );
        return tl;
      }
    },
    impact: {
      label: "RECIPE 03",
      title: "Give the landing weight",
      description:
        "The stamp braces, accelerates into the paper, compresses for two beats, and settles. The ring, flecks, and short camera jolt show the force.",
      pattern: "Anticipation + impact + secondary settle",
      timing: "0.18s brace, 0.16s contact, 0.34s settle",
      markup:
        '<div class="scene impact-scene">' +
        '<div class="stage-grid"></div>' +
        '<div class="stage-kicker">IMPACT / CONTACT / SETTLE</div>' +
        '<div class="impact-world">' +
        '<div class="impact-paper"></div>' +
        '<div class="impact-ring"></div>' +
        '<span class="impact-fleck"></span><span class="impact-fleck"></span>' +
        '<span class="impact-fleck"></span><span class="impact-fleck"></span>' +
        '<span class="impact-fleck"></span><span class="impact-fleck"></span>' +
        '<div class="impact-stamp">APPROVED</div>' +
        "</div>" +
        '<div class="impact-status">ANTICIPATION  -&gt;  CONTACT  -&gt;  FOLLOW-THROUGH</div>' +
        "</div>",
      code:
        'const tl = gsap.timeline({ paused: true });\n\n' +
        'tl.fromTo(stamp,\n' +
        '  { y: -230, rotation: -7, opacity: 0 },\n' +
        '  { y: -30, rotation: -2, opacity: 1,\n' +
        '    duration: 0.42, ease: "power3.out" }, 0.12);\n\n' +
        'tl.to(stamp, {\n' +
        '  y: -48, scale: 1.03,\n' +
        '  duration: 0.18, ease: "power2.out"\n' +
        '}, 0.55);\n\n' +
        'tl.to(stamp, {\n' +
        '  y: 0, scaleX: 1.08, scaleY: 0.88,\n' +
        '  duration: 0.16, ease: "expo.in"\n' +
        '}, 0.73);\n\n' +
        'tl.to(stamp, {\n' +
        '  scaleX: 1, scaleY: 1, rotation: 0,\n' +
        '  duration: 0.34, ease: "back.out(1.8)"\n' +
        '}, 0.89);',
      build: function () {
        var tl = gsap.timeline({ paused: true });
        var stamp = stage.querySelector(".impact-stamp");
        var ring = stage.querySelector(".impact-ring");
        var world = stage.querySelector(".impact-world");
        var flecks = stage.querySelectorAll(".impact-fleck");
        var fleckVectors = [
          [-86, -34, -18],
          [-62, 44, 28],
          [-24, -74, -55],
          [34, -68, 46],
          [72, 40, -32],
          [92, -18, 18]
        ];

        tl.fromTo(
          ".impact-paper",
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "sine.out" },
          0.08
        );
        tl.fromTo(
          stamp,
          { y: -230, rotation: -7, opacity: 0 },
          {
            y: -30,
            rotation: -2,
            opacity: 1,
            duration: 0.42,
            ease: "power3.out"
          },
          0.12
        );
        tl.to(
          stamp,
          { y: -48, scale: 1.03, duration: 0.18, ease: "power2.out" },
          0.55
        );
        tl.to(
          stamp,
          {
            y: 0,
            scaleX: 1.08,
            scaleY: 0.88,
            duration: 0.16,
            ease: "expo.in"
          },
          0.73
        );
        tl.fromTo(
          ring,
          { scale: 0.25, opacity: 0.9 },
          { scale: 1.65, opacity: 0, duration: 0.45, ease: "power2.out" },
          0.86
        );

        Array.prototype.forEach.call(flecks, function (fleck, index) {
          var vector = fleckVectors[index];
          tl.fromTo(
            fleck,
            { x: 0, y: 0, rotation: 0, opacity: 0 },
            {
              x: vector[0],
              y: vector[1],
              rotation: vector[2],
              opacity: 0.8,
              duration: 0.28,
              ease: "power3.out"
            },
            0.86
          );
          tl.to(
            fleck,
            { opacity: 0, duration: 0.25, ease: "sine.out" },
            1.1
          );
        });

        tl.to(
          world,
          {
            keyframes: [
              { x: -6, y: 4, duration: 0.035 },
              { x: 5, y: -3, duration: 0.04 },
              { x: -3, y: 2, duration: 0.045 },
              { x: 0, y: 0, duration: 0.06 }
            ],
            ease: "none"
          },
          0.86
        );
        tl.to(
          stamp,
          {
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
            duration: 0.34,
            ease: "back.out(1.8)"
          },
          0.89
        );
        tl.fromTo(
          ".impact-status",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
          1.18
        );
        return tl;
      }
    },
    transition: {
      label: "RECIPE 04",
      title: "Match velocity across the cut",
      description:
        "The outgoing panel accelerates into blur. The incoming panel starts at peak speed and decelerates into focus, so the eye follows one move through the seam.",
      pattern: "Accelerating exit + decelerating entry",
      timing: "0.33s out, 0.65s in, 0.05s overlap",
      markup:
        '<div class="scene transition-scene">' +
        '<section class="transition-panel outgoing">' +
        '<span class="panel-index">BEAT 03 / COST</span>' +
        "<h3>Paying for the same work.</h3>" +
        "<p>The old route accelerates away.</p>" +
        "</section>" +
        '<section class="transition-panel incoming">' +
        '<span class="panel-index">BEAT 04 / REUSE</span>' +
        "<h3>Take the shorter route.</h3>" +
        "<p>The next scene inherits the movement.</p>" +
        "</section>" +
        "</div>",
      code:
        'const tl = gsap.timeline({ paused: true });\n\n' +
        'tl.to(outgoing, {\n' +
        '  y: -150,\n' +
        '  filter: "blur(30px)",\n' +
        '  opacity: 0,\n' +
        '  duration: 0.33,\n' +
        '  ease: "power2.in"\n' +
        '}, 0.35);\n\n' +
        'tl.fromTo(incoming,\n' +
        '  { y: 150, filter: "blur(30px)", opacity: 0 },\n' +
        '  {\n' +
        '    y: 0,\n' +
        '    filter: "blur(0px)",\n' +
        '    opacity: 1,\n' +
        '    duration: 0.65,\n' +
        '    ease: "power2.out"\n' +
        '  },\n' +
        '  0.63\n' +
        ');',
      build: function () {
        var tl = gsap.timeline({ paused: true });
        var outgoing = stage.querySelector(".outgoing");
        var incoming = stage.querySelector(".incoming");

        gsap.set(incoming, {
          y: 150,
          filter: "blur(30px)",
          opacity: 0
        });
        tl.fromTo(
          outgoing.querySelector(".panel-index"),
          { opacity: 0, x: -16 },
          { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" },
          0.08
        );
        tl.fromTo(
          outgoing.querySelector("h3"),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.44, ease: "power3.out" },
          0.12
        );
        tl.to(
          outgoing,
          {
            y: -150,
            filter: "blur(30px)",
            opacity: 0,
            duration: 0.33,
            ease: "power2.in"
          },
          0.62
        );
        tl.fromTo(
          incoming,
          { y: 150, filter: "blur(30px)", opacity: 0 },
          {
            y: 0,
            filter: "blur(0px)",
            opacity: 1,
            duration: 0.65,
            ease: "power2.out"
          },
          0.9
        );
        tl.fromTo(
          incoming.querySelector("p"),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.34, ease: "power2.out" },
          1.18
        );
        return tl;
      }
    }
  };

  function updateIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function setPlayIcon(isPlaying) {
    var iconName = isPlaying ? "pause" : "play";
    playButton.innerHTML =
      '<i data-lucide="' +
      iconName +
      '" aria-hidden="true"></i><span class="sr-only">' +
      (isPlaying ? "Pause" : "Play") +
      "</span>";
    playButton.title = isPlaying ? "Pause" : "Play";
    updateIcons();
  }

  function updateTransport() {
    if (!timeline) {
      return;
    }
    var duration = timeline.duration();
    var current = timeline.time();
    var progress = duration > 0 ? current / duration : 0;
    scrubber.value = String(Math.round(progress * 1000));
    timeOutput.textContent =
      current.toFixed(2) + " / " + duration.toFixed(2) + "s";
    setPlayIcon(timeline.isActive());
  }

  function loadDemo(id, autoPlay) {
    var demo = demos[id];
    activeId = id;

    if (timeline) {
      timeline.kill();
      timeline = null;
    }

    gsap.killTweensOf(stage.querySelectorAll("*"));
    stage.innerHTML = demo.markup;
    stage.className = "stage stage-" + id;
    label.textContent = demo.label;
    title.textContent = demo.title;
    description.textContent = demo.description;
    pattern.textContent = demo.pattern;
    timing.textContent = demo.timing;
    code.textContent = demo.code;

    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-demo") === id;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    timeline = demo.build();
    timeline.eventCallback("onUpdate", updateTransport);
    timeline.eventCallback("onComplete", updateTransport);
    timeline.pause(0);
    updateTransport();

    if (autoPlay && !reduceMotion) {
      window.setTimeout(function () {
        if (activeId === id && timeline) {
          timeline.play(0);
        }
      }, 180);
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      loadDemo(tab.getAttribute("data-demo"), true);
    });
  });

  playButton.addEventListener("click", function () {
    if (!timeline) {
      return;
    }
    if (timeline.isActive()) {
      timeline.pause();
    } else if (timeline.progress() >= 1) {
      timeline.restart();
    } else {
      timeline.play();
    }
    updateTransport();
  });

  replayButton.addEventListener("click", function () {
    if (timeline) {
      timeline.restart();
    }
  });

  scrubber.addEventListener("input", function () {
    if (!timeline) {
      return;
    }
    timeline.pause();
    timeline.progress(Number(scrubber.value) / 1000, false);
    updateTransport();
  });

  copyButton.addEventListener("click", function () {
    navigator.clipboard.writeText(demos[activeId].code).then(function () {
      copyButton.innerHTML =
        '<i data-lucide="check" aria-hidden="true"></i><span class="sr-only">Copied</span>';
      copyButton.title = "Copied";
      updateIcons();
      window.setTimeout(function () {
        copyButton.innerHTML =
          '<i data-lucide="copy" aria-hidden="true"></i><span class="sr-only">Copy code</span>';
        copyButton.title = "Copy code";
        updateIcons();
      }, 1200);
    });
  });

  window.addEventListener("load", function () {
    if (!window.gsap) {
      stage.innerHTML =
        '<div style="padding:28px;color:#fff">GSAP could not load. Check the network connection.</div>';
      return;
    }
    updateIcons();
    loadDemo("type", true);
  });
})();
