"use strict";

const lessons = {
  exam: {
    title: "Sınavda bir soruda takıldım",
    intro: "Takıldığın soruyla ilgili adımları seç.",
    guide: [
      "Başla. Sınav sırasında bir soruda takıldın.",
      "Sorunun ne istediğini ve hangi bilgilerin verildiğini belirle. Bir yöntem seçip çözmeyi dene.",
      "Soruyu çözebildin mi? Evet ise 4’e, hayır ise 5’e git.",
      "Cevabını kontrol et ve cevap kâğıdına geçir. 7’ye git.",
      "Sorunun yanına işaret koy ve varsa kalan soruları çöz. Sonra 6’ya git.",
      "Hem süren hem de denemediğin bir yöntem varsa 2’ye dön. Aksi hâlde soruyu boş bırak ve 7’ye git.",
      "Bitiş. Bu soruyla ilgili işlem tamamlandı.",
    ],
  },
  triangle: {
    title: "Üç çubukla üçgen yapılabilir mi?",
    intro: "Üç uzunluk seç ve kenarları karşılaştır.",
    guide: [
      "Başla.",
      "Üç pozitif çubuk uzunluğu gir.",
      "En uzun çubuğu belirle. Diğer iki çubuğun uzunluğunu topla.",
      "Toplam en uzun çubuktan büyükse 5’e git. Küçük veya eşitse 6’ya git.",
      "Üçgen yapılabilir. 7’ye git.",
      "Üçgen yapılamaz. 7’ye git.",
      "Bitiş.",
    ],
  },
  sleep: {
    title: "Kitap mı okuyayım, uyumaya mı geçeyim?",
    intro: "Başlangıç saatini seç. Yatma saati 22.30.",
    guide: [
      "Başla. Başlangıç saatini gir.",
      "Saat 22.30 veya sonrasıysa 6’ya, daha erkense 3’e git.",
      "10 dakika kitap oku. Saat 22.30’a gelirse okumayı bırak. 4’e git.",
      "Uykun geldiyse veya saat 22.30 olduysa 6’ya git. İkisi de olmadıysa 5’e git.",
      "5 dakika sessizce dinlen. Saat 22.30’a gelirse beklemeyi bırak. 4’e geri dön.",
      "Işığı kapat ve uyumaya çalış. 7’ye git.",
      "Bitiş.",
    ],
  },
  prime: {
    title: "2ᵖ − 1 asal mı?",
    intro: "Bir üs seç ve çıkan sayının asal olup olmadığını gör.",
    guide: [
      "Başla.",
      "2 ile 31 arasında bir tam sayı p gir.",
      "n = 2ᵖ − 1 değerini hesapla. 2’den başlayarak karesi n’yi aşmayan adayları dene. Tam bölen bulunca dur.",
      "Tam bölen bulduysan 5’e, bulamadıysan 6’ya git.",
      "n asal değildir. Çarpanları göster ve 7’ye git.",
      "n asaldır. Sonucu göster ve 7’ye git.",
      "Bitiş.",
    ],
  },
};

const format = new Intl.NumberFormat("tr-TR");
const arrowIcon = '<svg class="icon" aria-hidden="true"><use href="#icon-arrow"></use></svg>';

function element(tag, className, content) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (content) item.textContent = content;
  return item;
}

function button(label, style, action, { arrow = false, submit = false } = {}) {
  const control = element("button", style, label);
  control.type = submit ? "submit" : "button";
  if (arrow) control.insertAdjacentHTML("beforeend", arrowIcon);
  if (action) control.addEventListener("click", action);
  return control;
}

function row(className, ...children) {
  const container = element("div", className);
  container.append(...children);
  return container;
}

function field(label, id, input) {
  const group = element("label", "field");
  group.htmlFor = id;
  input.id = id;
  group.append(element("span", "", label), input);
  return group;
}

function input(options) {
  return Object.assign(element("input"), options);
}

function form(panel, controls, calculate) {
  const wrapper = element("form");
  wrapper.noValidate = true;
  const error = element("p", "error-message");
  error.id = "error-" + panel.key;
  error.hidden = true;
  error.setAttribute("role", "alert");
  const fields = [...controls.querySelectorAll("input, select")];

  function clearError() {
    error.hidden = true;
    for (const field of fields) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
  }

  function showError(field, message) {
    error.textContent = message;
    error.hidden = false;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", error.id);
    panel.setTrail([], false);
    panel.result("Girdiyi kontrol et", message, "", "Girdi hatası");
    field.focus();
  }

  wrapper.addEventListener("input", clearError);
  wrapper.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError();
    calculate(showError);
  });
  wrapper.append(controls, error);
  return wrapper;
}

function examples(values, apply) {
  return row("samples example-samples", ...values.map(([label, value]) => button(label, "sample", () => apply(value))));
}

function customInput(label, entries, wrapper, decimal = false) {
  const details = element("details", "custom-input");
  details.append(element("summary", "", label), wrapper);
  let selected = entries[0];

  for (const entry of entries) {
    entry.inputMode = "none";
    entry.addEventListener("focus", () => {
      if (selected !== entry) {
        selected.classList.remove("keypad-active");
        selected = entry;
        selected.select();
      }
      selected.classList.add("keypad-active");
    });
  }

  function pressKey(key) {
    const { selectionStart: start, selectionEnd: end, value, maxLength } = selected;
    if (key === "Sil") {
      const first = start === end ? Math.max(0, start - 1) : start;
      selected.setRangeText("", first, end, "end");
    } else if (maxLength < 0 || value.length - (end - start) < maxLength) {
      selected.setRangeText(key, start, end, "end");
    }
    selected.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ...(decimal ? [","] : []), "0", "Sil"];
  const keypad = row("keypad", ...keys.map((key) => {
    const keypadKey = button(key, "secondary", () => pressKey(key));
    keypadKey.addEventListener("pointerdown", (event) => event.preventDefault());
    return keypadKey;
  }));
  keypad.setAttribute("role", "group");
  keypad.setAttribute("aria-label", "Ekran tuşları");
  wrapper.querySelector(".button-row").before(keypad);
  details.addEventListener("toggle", () => {
    if (details.open && !wrapper.contains(document.activeElement)) {
      selected.focus({ preventScroll: true });
      selected.select();
    }
  });
  return details;
}

const diagramScreen = document.getElementById("diagram-screen");

class LessonPanel {
  constructor(key, lesson) {
    this.key = key;
    this.root = document.getElementById("panel-" + key);
    this.root.append(document.getElementById("lesson").content.cloneNode(true));
    this.root.querySelector("h2").textContent = lesson.title;
    this.root.querySelector(".lesson-intro").textContent = lesson.intro;
    const guide = this.root.querySelector(".guide ol");
    guide.append(...lesson.guide.map((line) => element("li", "", line)));
    this.root.querySelector(".reset").addEventListener("click", () => this.reset());
    this.controls = this.root.querySelector(".controls");
    this.output = this.root.querySelector(".result");
    this.stage = this.root.querySelector(".diagram-stage");
    this.diagram = this.root.querySelector(".diagram-card");
    this.expand = this.root.querySelector(".diagram-expand");
    this.replay = this.root.querySelector(".diagram-replay");
    this.replay.addEventListener("click", () => this.draw(1));
    this.expand.addEventListener("click", () => {
      if (diagramScreen.open) {
        diagramScreen.close();
        return;
      }
      const marker = document.createComment("Akış şemasının yeri");
      this.diagram.before(marker);
      diagramScreen.className = "diagram-screen topic-" + key;
      diagramScreen.append(this.diagram);
      this.expand.textContent = "Kapat";
      this.expand.removeAttribute("aria-haspopup");
      diagramScreen.addEventListener("close", () => {
        marker.replaceWith(this.diagram);
        this.expand.textContent = "Şemayı büyüt";
        this.expand.setAttribute("aria-haspopup", "dialog");
        this.expand.focus({ preventScroll: true });
        this.draw();
      }, { once: true });
      diagramScreen.showModal();
      this.expand.focus();
      this.draw();
    });
    this.path = this.root.querySelector(".diagram-path");
    this.trail = [];
    this.drawnWidth = null;
    this.resize = new ResizeObserver(() => {
      const width = this.stage.clientWidth;
      const bucket = width < 790 ? "narrow" : "wide";
      if (width && this.drawnWidth !== bucket) this.draw();
    });
    this.resize.observe(this.stage);
  }

  reset() {
    this.setTrail([], false);
    this.setup();
  }

  draw(previousLength = this.trail.length) {
    const width = this.stage.clientWidth;
    if (!width) return;
    this.drawnWidth = width < 790 ? "narrow" : "wide";
    flowDiagrams.render(this.stage, this.key, this.trail, previousLength, width);
  }

  setTrail(trail, animate = true) {
    const extendsTrail = this.trail.every((step, index) => step === trail[index]);
    const previousLength = extendsTrail ? this.trail.length : 0;
    this.trail = trail;
    this.replay.hidden = trail.length < 2;
    this.path.textContent = trail.length ? "İzlenen kutular: " + trail.join(", ") : "Örneği çalıştırdığında izlenen adımlar burada açıklanır.";
    this.draw(animate ? previousLength : trail.length);
  }

  advance(...steps) {
    this.setTrail([...this.trail, ...steps]);
  }

  result(title, detail, math = "", label = "Sonuç") {
    this.output.querySelector(".result-label-text").textContent = label;
    this.output.querySelector(".result-title").textContent = title;
    this.output.querySelector(".result-detail").textContent = detail;
    const formula = this.output.querySelector(".result-math");
    formula.hidden = !math;
    formula.textContent = math;
    this.output.classList.remove("flash");
    void this.output.offsetWidth;
    this.output.classList.add("flash");
  }

  controlsFor(question, description, parts, focus = true) {
    const heading = element("p", "control-question", question);
    const copy = element("p", "control-copy", description);
    this.controls.replaceChildren(heading, copy, ...parts);
    if (focus) this.controls.querySelector("button, select, input")?.focus({ preventScroll: true });
  }
}

function readDecimal(raw) {
  const trimmed = raw.trim();
  if (!/^(?:\d+(?:[,.]\d+)?|[,.]\d+)$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(/[,.]/);
  return { digits: BigInt(whole + fraction), precision: fraction.length };
}

function exactText(value, precision) {
  if (!precision) return format.format(value);
  const digits = value.toString().padStart(precision + 1, "0");
  const whole = format.format(BigInt(digits.slice(0, -precision)));
  const fraction = digits.slice(-precision).replace(/0+$/, "");
  return fraction ? whole + "," + fraction : whole;
}

function triangleSetup(panel) {
  const entries = [3, 4, 5].map((length, index) => field("Çubuk " + (index + 1) + " (cm)", "length-" + index,
    input({ type: "text", value: length, required: true, autocomplete: "off" })));
  const inputs = entries.map((entry) => entry.querySelector("input"));
  const fields = row("fields", ...entries);
  const wrapper = form(panel, fields, (showError) => {
    const lengths = inputs.map((entry) => readDecimal(entry.value));
    const invalid = lengths.findIndex((length) => !length || length.digits === 0n);
    if (invalid !== -1) {
      showError(inputs[invalid], "Her çubuk için sıfırdan büyük bir uzunluk gir. Örneğin 3,5.");
      return;
    }
    const precision = Math.max(...lengths.map((length) => length.precision));
    const [a, b, c] = lengths.map(({ digits, precision: scale }) => digits * 10n ** BigInt(precision - scale))
      .sort((first, second) => first < second ? -1 : Number(first > second));
    const sum = a + b;
    const canBuild = sum > c;
    const symbol = canBuild ? ">" : sum === c ? "=" : "<";
    const lengthText = (value) => exactText(value, precision);
    const comparison = lengthText(a) + " + " + lengthText(b) + " = " + lengthText(sum) + " " + symbol + " " + lengthText(c);
    const reason = canBuild ? "İki kısa kenarın toplamı en uzun kenardan büyük."
      : sum === c ? "Toplam en uzun kenara eşit. Çubuklar düz bir çizgi oluşturur."
        : "İki kısa kenarın toplamı en uzun kenardan küçük. Uçlar birleşmez.";
    panel.setTrail([1, 2, 3, 4, canBuild ? 5 : 6, 7]);
    panel.result(canBuild ? "Üçgen yapılabilir" : "Üçgen yapılamaz", reason, comparison);
  });
  wrapper.append(row("button-row", button("Üçgeni kontrol et", "primary", null, { submit: true, arrow: true })));
  panel.controls.replaceChildren(
    examples([["3, 4, 5", [3, 4, 5]], ["3, 4, 7", [3, 4, 7]], ["2, 3, 8", [2, 3, 8]]], (values) => {
      inputs.forEach((entry, index) => { entry.value = values[index]; });
      wrapper.requestSubmit();
    }),
    customInput("Kendi uzunluklarını gir", inputs, wrapper, true),
  );
  panel.result("Kenarları karşılaştır", "İki kısa çubuğun toplamı, en uzun çubuktan büyük olmalı.");
}

function primeSetup(panel) {
  const exponent = input({ type: "text", maxLength: 2, value: 11, required: true, autocomplete: "off" });
  const fields = row("fields", field("Üs değeri · p (2–31)", "prime-exponent", exponent));
  fields.classList.add("field-single");
  const wrapper = form(panel, fields, (showError) => {
    const p = Number(exponent.value.trim());
    if (!/^\d{1,2}$/.test(exponent.value.trim()) || p < 2 || p > 31) {
      showError(exponent, "2 ile 31 arasında bir tam sayı gir.");
      return;
    }
    const n = 2 ** p - 1;
    const limit = Math.floor(Math.sqrt(n));
    let divisor = 2;
    while (divisor <= limit && n % divisor !== 0) divisor += 1;
    const found = divisor <= limit;
    const formattedN = format.format(n);
    const superscript = String(p).replace(/\d/g, (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]);
    const math = "2" + superscript + " − 1 = " + formattedN + (found ? " = " + format.format(divisor) + " × " + format.format(n / divisor) : "");
    const detail = found ? formattedN + ", " + format.format(divisor) + " sayısına tam bölünür."
      : limit < 2 ? "Kontrol sınırı 1. 3’ün pozitif bölenleri yalnızca 1 ve 3."
        : "2’den " + format.format(limit) + " sayısına kadar hiçbir aday " + formattedN + " sayısını tam bölmedi.";
    panel.setTrail([1, 2, 3, 4, found ? 5 : 6, 7]);
    panel.result(formattedN + (found ? " asal değildir" : " asaldır"), detail, math);
  });
  wrapper.append(row("button-row", button("Asallığı kontrol et", "primary", null, { submit: true, arrow: true })));
  panel.controls.replaceChildren(
    examples([["p = 2", 2], ["p = 7", 7], ["p = 11", 11]], (value) => {
      exponent.value = value;
      wrapper.requestSubmit();
    }),
    customInput("Kendi üssünü gir", [exponent], wrapper),
  );
  panel.result("Formül ve bölen testi", "Önce sayıyı hesapla. Karekök sınırına kadar bir tam bölen bulursan sayı asal değildir.", "n = 2ᵖ − 1");
}

const bedtime = 22 * 60 + 30;

function clockText(minutes) {
  return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
}

function sleepSetup(panel, prefilled = "22:10") {
  const [presetHour, presetMinute] = prefilled.split(":");
  const hourInput = input({ type: "text", value: presetHour, maxLength: 2, required: true });
  const minuteInput = input({ type: "text", value: presetMinute, maxLength: 2, required: true });
  const fields = row("fields", field("Saat · 0–23", "sleep-hour", hourInput), field("Dakika · 0–59", "sleep-minute", minuteInput));
  fields.classList.add("field-single");

  function finish(minutes, detail, startTime) {
    panel.advance(6, 7);
    panel.result("Uyumaya geç", detail, "Saat " + clockText(minutes));
    panel.controlsFor("Akış tamamlandı", "Işığı kapat ve uyumaya çalış.",
      [button("Başka saat dene", "secondary", () => sleepSetup(panel, startTime))]);
  }

  function wait(minutes, remaining, step, startTime) {
    const next = Math.min(minutes + remaining, bedtime);
    panel.advance(step, 4);
    if (next >= bedtime) {
      const action = step === 3 ? "Kitap okurken" : "Dinlenirken";
      finish(next, action + " saat 22.30’a ulaştı.", startTime);
      return;
    }
    const action = step === 3 ? "Kitap okuduktan sonra" : "Dinlendikten sonra";
    panel.result("Uykunu kontrol et", action + " yatma saatine " + (bedtime - next) + " dakika kaldı.", clockText(minutes) + " → " + clockText(next), "Karar");
    panel.controlsFor("Uykun geldi mi?", "Şu an saat " + clockText(next) + ".",
      [row("button-row",
        button("Evet, uykum geldi", "primary", () => finish(next, "Yatma saati gelmeden uykun geldi.", startTime), { arrow: true }),
        button("Hayır, dinlen", "secondary", () => wait(next, 5, 5, startTime)),
      )]);
  }

  const wrapper = form(panel, fields, (showError) => {
    const hour = Number(hourInput.value);
    const minute = Number(minuteInput.value);
    if (!/^\d{1,2}$/.test(hourInput.value) || hour > 23) {
      showError(hourInput, "0 ile 23 arasında bir saat gir.");
      return;
    }
    if (!/^\d{1,2}$/.test(minuteInput.value) || minute > 59) {
      showError(minuteInput, "0 ile 59 arasında bir dakika gir.");
      return;
    }
    const now = hour * 60 + minute;
    const startTime = clockText(now);
    panel.setTrail([1, 2]);
    if (now >= bedtime) {
      finish(now, "Saat 22.30 veya daha geç olduğu için doğrudan uyku adımına geçtin.", startTime);
    } else {
      wait(now, 10, 3, startTime);
    }
  });
  wrapper.append(row("button-row", button("Akışı başlat", "primary", null, { submit: true, arrow: true })));
  panel.setTrail([], false);
  panel.controls.replaceChildren(
    examples([["22:10", "22:10"], ["22:29", "22:29"], ["22:40", "22:40"]], (value) => {
      [hourInput.value, minuteInput.value] = value.split(":");
      wrapper.requestSubmit();
    }),
    customInput("Kendi saatini gir", [hourInput, minuteInput], wrapper),
  );
  panel.result("Yatma saati 22.30", "Saat erkense kitap okuyabilir veya uykun gelene kadar kısa süre dinlenebilirsin.");
}

const methods = [
  ["Denklem kur", "Verilenleri ve isteneni belirle. Bilinmeyene bir harf verip bir denklem kurmayı dene."],
  ["Şekil çiz", "Soruyu yeniden oku. Durumu bir şekille çiz ve verilenleri şeklin üzerine yaz."],
  ["Tablo yap", "Verilenleri satır ve sütunlara yerleştir. Aralarındaki ilişkiyi bulmaya çalış."],
  ["Seçenekleri ele", "Soru çoktan seçmeliyse uymayan seçenekleri ele. Kalanları tek tek kontrol et."],
];

function examSetup(panel) {
  const used = new Set();
  let remainingQuestionsDone = false;

  function finish(solved, detail) {
    panel.result(solved ? "Cevabı işaretle" : "Soruyu boş bırak", detail);
    panel.controlsFor("Akış tamamlandı", solved ? "Çözümünü kontrol et ve cevabını cevap kâğıdına geçir."
      : "Bu soru için ayırdığın süreyi burada bitir.",
    [button("Baştan başla", "secondary", () => {
      panel.reset();
      panel.controls.querySelector("button").focus({ preventScroll: true });
    })]);
  }

  function remainingTime() {
    remainingQuestionsDone = true;
    panel.advance(6);
    panel.result("İkinci denemeyi değerlendir", "Geri dönmek için hem zaman hem de denemediğin bir çözüm yolu gerekir.", "", "Karar");
    const choices = [
      button("Sürem yok", "secondary", () => {
        panel.advance(7);
        finish(false, "Süren kalmadığı için sınavın sonuna geldin.");
      }),
      button("Yeni yöntemim yok", "secondary", () => {
        panel.advance(7);
        finish(false, "Yeni bir yol bulamadığın için bu soruda tekrar aynı adımı denemedin.");
      }),
    ];
    if (used.size < methods.length) {
      choices.unshift(button("Sürem ve yeni yöntemim var", "primary", () => {
        panel.advance(2);
        chooseMethod();
      }, { arrow: true }));
    }
    panel.controlsFor("Süren ve yeni bir yöntemin var mı?",
      used.size === methods.length ? "Bu örnekteki dört yöntemi de denedin." : "Diğer soruları bitirdin. İki koşul da sağlanıyorsa soruya dön.",
      [row("button-row", ...choices)]);
  }

  function outcome(method) {
    panel.advance(3);
    panel.result(method[0], method[1], "", "Denenen yöntem");
    panel.controlsFor("Soruyu çözebildin mi?", "Denediğin yöntemin sonucunu seç.", [row("button-row",
      button("Evet, çözdüm", "primary", () => {
        panel.advance(4, 7);
        finish(true, "Bulduğun sonucun sorulan şeye cevap verdiğini kontrol et.");
      }, { arrow: true }),
      button("Hayır, takıldım", "secondary", () => {
        panel.advance(5);
        if (remainingQuestionsDone) {
          panel.result("Kalan süreyi kontrol et", "Diğer soruları tamamladın. Bu soru için süreni ve yeni bir yöntemin olup olmadığını tekrar kontrol et.", "", "Sıradaki adım");
          panel.controlsFor("Bu denemede de çözemedin", "Diğer sorular tamamlandı. Bu soruya yeniden zaman ayırıp ayıramayacağına karar ver.",
            [button("Süreyi kontrol et", "primary", remainingTime, { arrow: true })]);
          return;
        }
        panel.result("Soruyu sona bırak", "Sorunun yanına küçük bir işaret koy ve kalan sorulara geç.", "", "Sıradaki adım");
        panel.controlsFor("Diğer sorulara geç", "Kalan soruları tamamladıktan sonra bu soruyu yeniden değerlendir.",
          [button("Diğer soruları bitirdim", "primary", remainingTime, { arrow: true })]);
      }),
    )]);
  }

  function chooseMethod() {
    const returning = used.size > 0;
    const choices = methods.flatMap(([name], index) => {
      if (used.has(index)) return [];
      return [button(name, "sample", () => {
        used.add(index);
        outcome(methods[index]);
      })];
    });
    panel.controlsFor(returning ? "Farklı bir çözüm yolu seç" : "Soruyu tekrar incele",
      returning ? "Listede yalnızca henüz denemediğin yöntemler var." : "Verilenleri ve senden isteneni belirle. Sonra bir yöntem seç.",
      [row("samples", ...choices)]);
    panel.result("Çözüm yöntemini seç", "Seçtiğin yöntemi uyguladıktan sonra soruyu çözüp çözemediğini söyle.", "", "Sıradaki adım");
  }

  panel.controlsFor("Sınav senaryosunu dene", "Bir soruyu ilk bakışta çözemedin. Sırada ne yapacaksın?",
    [button("Senaryoyu başlat", "primary", () => {
      panel.setTrail([1, 2]);
      chooseMethod();
    }, { arrow: true })], false);
  panel.result("Karar senin", "Şema, seçtiğin yola göre ilerler. İstersen soruya yeni bir yöntemle dönebilirsin.");
}

const setups = { exam: examSetup, triangle: triangleSetup, sleep: sleepSetup, prime: primeSetup };
const panels = Object.fromEntries(Object.entries(lessons).map(([key, lesson]) => {
  const panel = new LessonPanel(key, lesson);
  panel.setup = () => setups[key](panel);
  panel.setup();
  return [key, panel];
}));

panels.prime.root.append(document.getElementById("prime-note").content.cloneNode(true));

const tabs = [...document.querySelectorAll('[role="tab"]')];

function activateTab(tab, moveFocus) {
  for (const item of tabs) {
    const selected = item === tab;
    const panel = panels[item.id.slice(4)];
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
    panel.root.hidden = !selected;
    panel.root.classList.toggle("entered", selected);
    if (selected) panel.draw();
  }
  if (moveFocus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab, false));
  tab.addEventListener("keydown", (event) => {
    let next;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    activateTab(tabs[next], true);
  });
});

panels.exam.draw();

const screenToggle = document.querySelector(".screen-toggle");
if (document.fullscreenEnabled) {
  screenToggle.hidden = false;
  screenToggle.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      panels[tabs.find((tab) => tab.getAttribute("aria-selected") === "true").id.slice(4)].expand.click();
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const full = Boolean(document.fullscreenElement);
    screenToggle.setAttribute("aria-pressed", String(full));
    screenToggle.textContent = full ? "Tam ekrandan çık" : "Tam ekran";
  });
}

function setupWelcome() {
  const dialog = document.getElementById("welcome");
  const title = document.getElementById("welcome-title");
  const description = document.getElementById("welcome-description");
  const actions = dialog.querySelector(".welcome-actions");
  const opener = document.getElementById("reopen-welcome");
  const key = "akis-atolyesi-welcome";
  let openedFromFooter = false;

  function remember() {
    try { sessionStorage.setItem(key, "seen"); } catch { /* The dialog can run without storage. */ }
  }

  function render(stage) {
    const retry = stage === 2;
    const guest = stage === 3;
    dialog.classList.toggle("escalated", retry);
    title.textContent = retry ? "ADIN MUHAMMET EMİN Mİ?" : guest ? "Emin olamadık." : "Adın Muhammet Emin mi?";
    description.textContent = retry ? "Bir de büyük harflerle soralım." : guest ? "O zaman atölyeye misafir olarak katılabilirsin."
      : "İlk akış, senin seçiminle başlıyor.";
    actions.replaceChildren(button(guest ? "Misafir olarak gir" : "Evet, benim", "primary", () => dialog.close(), { arrow: true }));
    if (!guest) actions.append(button("Hayır", "secondary", () => render(stage + 1)));
    if (dialog.open) actions.querySelector("button").focus();
  }

  function open(fromFooter) {
    openedFromFooter = fromFooter;
    render(1);
    dialog.showModal();
    actions.querySelector("button").focus();
  }

  dialog.addEventListener("close", () => {
    remember();
    if (openedFromFooter) opener.focus({ preventScroll: true });
    else tabs[0].focus({ preventScroll: true });
  });
  opener.addEventListener("click", () => open(true));
  let seen = false;
  try { seen = sessionStorage.getItem(key) === "seen"; } catch { /* Treat this as the first visit. */ }
  if (!seen) open(false);
}

setupWelcome();
