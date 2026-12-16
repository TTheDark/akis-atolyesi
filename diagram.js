const flowDiagrams = (() => {
  const svgNamespace = "http://www.w3.org/2000/svg";

  const labels = {
    exam: [
      ["terminator", ["Başla"]],
      ["process", ["Soruyu incele","Çözmeyi dene"]],
      ["decision", ["Çözebildim mi?"]],
      ["process", ["Cevabı kontrol et","Sonucu yaz"]],
      ["process", ["Soruyu işaretle","Kalanları çöz"]],
      ["decision", ["Süre ve","yeni yol","var mı?"]],
      ["terminator", ["Bitiş"]],
    ],
    triangle: [
      ["terminator", ["Başla"]],
      ["io", ["Kenarları gir"]],
      ["process", ["En uzunu bul","Diğer ikisini topla"]],
      ["decision", ["Toplam en","uzunu aşar mı?"]],
      ["io", ["Üçgen","yapılabilir"]],
      ["io", ["Üçgen","yapılamaz"]],
      ["terminator", ["Bitiş"]],
    ],
    sleep: [
      ["terminator", ["Başla"]],
      ["decision", ["22.30 veya","sonrası mı?"]],
      ["process", ["Kitap oku","10 dk kadar"]],
      ["decision", ["Uykun var","mı? Veya saat","≥ 22.30 mu?"]],
      ["process", ["Dinlen","5 dk kadar"]],
      ["process", ["Işığı kapat,","uyumaya çalış"]],
      ["terminator", ["Bitiş"]],
    ],
    prime: [
      ["terminator", ["Başla"]],
      ["io", ["Üssü gir (p)"]],
      ["process", ["n = 2ᵖ − 1","√n’ye kadar","bölen ara"], ["n = 2ᵖ − 1 hesapla","√n’ye kadar bölen ara"]],
      ["decision", ["Tam bölen","bulundu mu?"]],
      ["io", ["Asal değildir"]],
      ["io", ["Asaldır"]],
      ["terminator", ["Bitiş"]],
    ],
  };

  function svg(name, attributes = {}, content = "") {
    const element = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) {
      element.setAttribute(key, value);
    }
    if (content) element.textContent = content;
    return element;
  }

  function point(node, side) {
    switch (side) {
      case "top": return [node.x, node.y - node.h / 2];
      case "bottom": return [node.x, node.y + node.h / 2];
      case "left": return [node.x - node.w / 2, node.y];
      case "right": return [node.x + node.w / 2, node.y];
      case "lowerLeft": return [node.x - node.w / 4, node.y + node.h / 4];
      case "lowerRight": return [node.x + node.w / 4, node.y + node.h / 4];
      case "upperRight": return [node.x + node.w / 4, node.y - node.h / 4];
      default: throw new Error("Bilinmeyen şema bağlantısı: " + side);
    }
  }

  function boardLayout(topic) {
    const middle = 205;
    const normal = [
      [69, middle, 105, 57], [220, middle, 166, 75], [422, middle, 201, 90],
      [672, middle, 246, 151], [887, 107, 173, 67], [887, 303, 173, 67], [1031, middle, 105, 57],
    ];
    const exam = [
      [69, middle, 105, 57], [238, middle, 194, 74], [488, middle, 260, 151],
      [712, 107, 195, 76], [712, 299, 195, 76], [945, 299, 245, 137], [1031, 107, 105, 57],
    ];
    const sleep = [
      [69, middle, 105, 57], [239, middle, 208, 139], [455, middle, 170, 74], [698, middle, 276, 150],
      [688, 336, 196, 63], [858, 67, 212, 64], [1031, 67, 105, 57],
    ];
    return { width: 1100, height: topic === "exam" ? 408 : 389, positions: topic === "exam" ? exam : topic === "sleep" ? sleep : normal };
  }

  function layoutFor(topic) {
    const width = 336;
    const middle = width / 2;
    const left = 81;
    const right = width - left;

    if (topic === "sleep") {
      const center = 111;
      const rest = 258;
      return {
        width,
        height: 562,
        positions: [
          [center, 34, 108, 36],
          [center, 125, 177, 92],
          [center, 225, 167, 54],
          [center, 346, 158, 110],
          [rest, 360, 118, 62],
          [center, 460, 168, 51],
          [center, 526, 108, 36],
        ],
      };
    }

    if (topic === "exam") {
      return {
        width,
        height: 577,
        positions: [
          [middle, 34, 108, 36],
          [middle, 108, 206, 58],
          [middle, 207, 192, 89],
          [left, 317, 137, 58],
          [right, 317, 137, 58],
          [right - 2, 430, 147, 106],
          [middle, 538, 108, 38],
        ],
      };
    }

    return {
      width,
      height: 501,
      positions: [
        [middle, 34, 108, 36],
        [middle, 107, 215, 47],
        [middle, 193, 221, 62],
        [middle, 297, 218, 91],
        [left, 391, 143, 53],
        [right, 391, 143, 53],
        [middle, 466, 108, 37],
      ],
    };
  }

  function boardRoutes(topic, nodes) {
    const at = (step, side) => point(nodes[step], side);
    const route = (from, to, points, label) => ({ from, to, points, label });
    const across = (from, to, label) => route(from, to, [at(from, "right"), at(to, "left")], label);
    const branch = (from, to, top, label) => {
      const start = at(from, top ? "top" : "bottom");
      const end = at(to, "left");
      return route(from, to, [start, [start[0], end[1]], end], label);
    };
    const merge = (from, to, top) => {
      const start = at(from, "right");
      const end = at(to, top ? "top" : "bottom");
      return route(from, to, [start, [end[0], start[1]], end]);
    };

    if (topic === "exam") {
      return [
        across(1, 2), across(2, 3),
        branch(3, 4, true, ["Evet", 556, 86]),
        branch(3, 5, false, ["Hayır", 553, 322]),
        across(4, 7), across(5, 6),
        route(6, 7, [at(6, "top"), [945, 188], [1031, 188], at(7, "bottom")], ["Hayır", 989, 211]),
        route(6, 2, [at(6, "bottom"), [945, 387], [238, 387], at(2, "bottom")], ["Evet · Yeni yol", 566, 370]),
      ];
    }

    if (topic === "sleep") {
      const restRight = at(5, "right");
      const restLeft = at(5, "left");
      const retry = at(4, "lowerLeft");
      return [
        across(1, 2), across(2, 3, ["Hayır", 355, 262]), across(3, 4),
        branch(2, 6, true, ["Evet", 462, 46]),
        route(4, 6, [at(4, "top"), [698, 118], [858, 118], at(6, "bottom")], ["Evet", 776, 140]),
        route(4, 5, [at(4, "right"), [899, 205], [899, restRight[1]], restRight], ["Hayır", 872, 182]),
        route(5, 4, [restLeft, [551, restLeft[1]], [551, 267], [retry[0], 267], retry], ["Tekrar kontrol", 587, 287]),
        across(6, 7),
      ];
    }

    return [
      across(1, 2), across(2, 3), across(3, 4),
      branch(4, 5, true, ["Evet", 742, 86]),
      branch(4, 6, false, ["Hayır", 742, 325]),
      merge(5, 7, true), merge(6, 7, false),
    ];
  }

  function routesFor(topic, nodes, width) {
    const at = (step, side) => point(nodes[step], side);
    const down = (from, to) => ({ from, to, points: [at(from, "bottom"), at(to, "top")] });
    const branch = (from, to, left, label) => {
      const start = at(from, left ? "lowerLeft" : "lowerRight");
      const end = at(to, "top");
      return {
        from, to,
        points: [start, [end[0], start[1]], end],
        label: [label, end[0] + (left ? -21 : 22), (start[1] + end[1]) / 2 + 1],
      };
    };
    const join = (from, to, left) => {
      const start = at(from, "bottom");
      const end = at(to, left ? "left" : "right");
      return { from, to, points: [start, [start[0], end[1]], end] };
    };

    if (topic === "sleep") {
      const rail = 9;
      const firstYes = at(2, "left");
      const bed = at(6, "left");
      const rest = at(5, "left");
      const restTop = at(5, "top");
      const retry = at(4, "upperRight");
      const decisionRight = at(4, "right");
      const returnHeight = 274;
      return [
        down(1, 2),
        { from: 2, to: 3, points: down(2, 3).points, label: ["Hayır", nodes[2].x + 28, 182] },
        { from: 2, to: 6, points: [firstYes, [rail, firstYes[1]], [rail, bed[1]], bed], label: ["Evet", rail + 21, 273] },
        down(3, 4),
        { from: 4, to: 5, points: [decisionRight, [(decisionRight[0] + rest[0]) / 2, decisionRight[1]], [(decisionRight[0] + rest[0]) / 2, rest[1]], rest], label: ["Hayır", (decisionRight[0] + rest[0]) / 2 + 14, 315] },
        { from: 4, to: 6, points: down(4, 6).points, label: ["Evet", nodes[4].x + 26, 416] },
        { from: 5, to: 4, points: [restTop, [restTop[0], returnHeight], [retry[0], returnHeight], retry], label: ["Tekrar kontrol", (restTop[0] + retry[0]) / 2, returnHeight - 11] },
        down(6, 7),
      ];
    }

    const routes = [
      down(1, 2), down(2, 3),
      ...(topic === "exam" ? [] : [down(3, 4)]),
      branch(topic === "exam" ? 3 : 4, topic === "exam" ? 4 : 5, true, "Evet"),
      branch(topic === "exam" ? 3 : 4, topic === "exam" ? 5 : 6, false, "Hayır"),
      join(topic === "exam" ? 4 : 5, 7, true),
      join(6, 7, false),
    ];

    if (topic === "exam") {
      const start = at(6, "right");
      const end = at(2, "right");
      const rail = width - 5;
      const exit = routes.find((route) => route.from === 6 && route.to === 7);
      exit.label = ["Hayır", nodes[6].x + 23, 508];
      routes.push(
        down(5, 6),
        { from: 6, to: 2, points: [start, [rail, start[1]], [rail, end[1]], end], label: ["Evet", rail - 21, 155] },
      );
    }

    return routes;
  }

  function shapeFor(node, type) {
    const { x, y, w, h } = node;
    if (type === "decision") {
      return svg("polygon", { points: [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]].map((p) => p.join(",")).join(" ") });
    }
    if (type === "io") {
      const lean = 11;
      const left = x - w / 2;
      const right = x + w / 2;
      return svg("polygon", { points: [[left + lean, y - h / 2], [right, y - h / 2], [right - lean, y + h / 2], [left, y + h / 2]].map((p) => p.join(",")).join(" ") });
    }
    return svg("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: type === "terminator" ? h / 2 : 7 });
  }

  function addMarkers(canvas, id, narrow) {
    const defs = svg("defs");
    for (const style of ["muted", "highlight"]) {
      const marker = svg("marker", {
        id: id + "-" + style,
        viewBox: "0 0 9 8",
        refX: 8,
        refY: 4,
        markerWidth: narrow ? 8 : 11,
        markerHeight: narrow ? 7 : 10,
        orient: "auto",
        markerUnits: "userSpaceOnUse",
      });
      marker.append(svg("path", { d: "M0 0 8 4 0 8 2.2 4Z", class: "arrow-" + style }));
      defs.append(marker);
    }
    canvas.append(defs);
  }

  function render(stage, topic, trail, previousLength, widthOverride = null) {
    const available = widthOverride ?? stage.clientWidth;
    if (available === 0) return;
    const narrow = available < 790;
    const layout = narrow ? layoutFor(topic) : boardLayout(topic);
    const nodes = Object.fromEntries(layout.positions.map(([x, y, w, h], index) => [index + 1, { x, y, w, h }]));
    const routes = narrow ? routesFor(topic, nodes, layout.width) : boardRoutes(topic, nodes);
    const steps = new Set(trail);
    const priorSteps = new Set(trail.slice(0, Math.max(1, previousLength)));
    const visited = new Set();
    const priorEdges = new Set();
    const animated = new Map();
    const arrivals = new Map();
    for (let index = 1; index < trail.length; index += 1) {
      const key = trail[index - 1] + "-" + trail[index];
      visited.add(key);
      if (index >= previousLength) {
        const delay = (index - Math.max(1, previousLength)) * 330;
        if (!animated.has(key)) animated.set(key, []);
        animated.get(key).push(delay);
        if (!arrivals.has(trail[index])) arrivals.set(trail[index], []);
        arrivals.get(trail[index]).push(delay + 265);
      } else {
        priorEdges.add(key);
      }
    }

    const canvas = svg("svg", {
      viewBox: "0 0 " + layout.width + " " + layout.height,
      class: "flow-svg" + (narrow ? " narrow" : ""),
      "aria-hidden": "true",
    });
    const markerId = "arrow-" + topic;
    addMarkers(canvas, markerId, narrow);

    for (const route of routes) {
      const key = route.from + "-" + route.to;
      const d = route.points.map(([x, y], index) => (index ? "L" : "M") + x + " " + y).join(" ");
      const isVisited = visited.has(key);
      const path = svg("path", {
        d,
        class: "edge" + (isVisited ? " visited" : ""),
        "data-edge": key,
        "marker-end": "url(#" + markerId + (isVisited ? "-highlight" : "-muted") + ")",
      });
      const start = animated.get(key)?.[0];
      if (start !== undefined && !priorEdges.has(key)) {
        path.classList.add("edge-reveal");
        path.style.setProperty("--delay", start + "ms");
      }
      canvas.append(path);
      for (const delay of animated.get(key) ?? []) {
        const beam = svg("path", { d, class: "edge-beam", pathLength: 1 });
        const dot = svg("circle", { r: narrow ? 4.5 : 6, class: "route-dot" });
        beam.style.setProperty("--delay", delay + "ms");
        dot.style.setProperty("--delay", delay + "ms");
        dot.append(svg("animateMotion", { path: d, begin: delay + "ms", dur: "500ms" }));
        canvas.append(beam, dot);
      }
    }

    labels[topic].forEach(([type, desktop, mobile], index) => {
      const step = index + 1;
      const active = trail.at(-1) === step;
      const group = svg("g", {
        class: "flow-node " + type + (steps.has(step) ? " visited" : "") + (active ? " current" : ""),
        "data-step": step,
      });
      const arrival = arrivals.get(step)?.[0];
      if (arrival !== undefined && !priorSteps.has(step)) {
        group.classList.add("node-reveal");
        group.style.setProperty("--delay", arrival + "ms");
      }
      const node = nodes[step];
      const shape = shapeFor(node, type);
      shape.setAttribute("class", "node-shape");
      group.append(shape);
      const lines = (narrow && mobile) || desktop;
      const lineHeight = narrow ? 17 : 23;
      const firstLine = node.y - (lines.length - 1) * lineHeight / 2 + (narrow ? 5 : 7);
      lines.forEach((line, lineIndex) => {
        group.append(svg("text", { x: node.x, y: firstLine + lineIndex * lineHeight, class: "node-text" }, line));
      });
      for (const delay of arrivals.get(step) ?? []) {
        const ring = shapeFor(node, type);
        ring.setAttribute("class", "step-ring");
        ring.style.setProperty("--delay", delay + "ms");
        group.append(ring);
      }
      canvas.append(group);
    });

    for (const route of routes.filter(({ label }) => label)) {
      const [label, x, y] = route.label;
      const pillWidth = label.length > 6 ? (narrow ? 98 : 152) : (narrow ? 43 : 61);
      const pillHeight = narrow ? 19 : 25;
      const group = svg("g", { class: "edge-label" + (visited.has(route.from + "-" + route.to) ? " visited" : "") });
      group.append(
        svg("rect", { x: x - pillWidth / 2, y: y - pillHeight / 2, width: pillWidth, height: pillHeight, rx: pillHeight / 2, class: "edge-label-bg" }),
        svg("text", { x, y: y + (narrow ? 4 : 5), class: "edge-label-text" }, label),
      );
      canvas.append(group);
    }
    stage.replaceChildren(canvas);
  }

  return { render };
})();
