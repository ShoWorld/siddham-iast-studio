(() => {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  const status = document.querySelector("#status");
  const setStatus = message => { status.textContent = message; };
  const copyText = async text => {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      const fallback = document.createElement("textarea");
      fallback.value = text;
      fallback.setAttribute("readonly", "");
      fallback.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(fallback);
      fallback.select();
      const copied = document.execCommand("copy");
      fallback.remove();
      if (!copied) throw error;
    }
  };
  const iastToSiddham = text => {
    const normalized = text.replace(/\[未識別:[^\]]+\]/g, "").replace(/\[猜測:([^\]]+)\]/g, "$1")
      .replace(/[A-Z]/g, character => character.toLowerCase()).replace(/[‐‑‒–—-]/g, " ")
      .replace(/ṃ/g, "ṁ").replace(/\s+/g, " ").trim();
    if (!normalized || !window.BonjiInput) return "";
    return BonjiInput.ascii2siddham(BonjiInput.ascii2symbol(BonjiInput.latin2ascii(normalized)));
  };
  const formatIastForPreview = text => {
    const normalized = text.replace(/[A-Z]/g, character => character.toLowerCase())
      .replace(/[‐‑‒–—-]/g, " ").replace(/ṃ/g, "ṁ").replace(/\s+/g, " ").trim();
    if (!normalized || !window.BonjiInput) return text;
    return BonjiInput.ascii2latin(BonjiInput.latin2ascii(normalized), { transliteration: "IAST" });
  };

  document.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach(item => item.classList.toggle("primary", item === button));
    document.querySelectorAll(".panel").forEach(panel => panel.classList.toggle("active", panel.id === button.dataset.tab));
  }));

  const iastInput = document.querySelector("#iastInput");
  const iastOutput = document.querySelector("#iastOutput");
  const iastPreview = document.querySelector("#iastPreview");
  const updateInput = () => {
    iastOutput.textContent = iastToSiddham(iastInput.value);
    iastPreview.textContent = formatIastForPreview(iastInput.value);
  };
  iastInput.addEventListener("input", updateInput);
  const randomSample = Object.assign(document.createElement("button"), {
    type: "button", textContent: "十小咒隨機範例", disabled: !(window.USER_MANTRA_IAST || []).length
  });
  document.querySelector("#iastCopy").before(randomSample);
  randomSample.addEventListener("click", () => {
    const samples = window.USER_MANTRA_IAST || [];
    if (!samples.length) return;
    const sample = samples[Math.floor(Math.random() * samples.length)];
    iastInput.value = sample.iast;
    updateInput();
    setStatus(`已載入十小咒範例：${sample.title}`);
  });
  document.querySelector("#iastCopy").addEventListener("click", async () => {
    try {
      await copyText(iastOutput.textContent || "");
      setStatus("已複製悉曇字。");
    } catch (error) {
      setStatus("複製失敗，請直接選取悉曇文字後複製。");
    }
  });

  const previewOrderLabel = document.createElement("label");
  previewOrderLabel.textContent = "閱讀預覽 ";
  previewOrderLabel.innerHTML += `<select id="siddhamDocumentPreviewOrder">
    <option value="iast-top">IAST 在上（IAST 為主）</option>
    <option value="siddham-top">悉曇在上（悉曇為主）</option>
  </select>`;
  document.querySelector(".appearance").appendChild(previewOrderLabel);

  const previewSpacing = document.createElement("label");
  previewSpacing.className = "preview-spacing-control";
  previewSpacing.title = "0 為預設；負數更靠近，正數更疏。控制「IAST」跟「悉曇」同一行的距離";
  previewSpacing.innerHTML = '行距 <input id="siddhamDocumentPreviewSpacing" type="number" min="-9" max="12" step="1" value="0" inputmode="numeric" aria-label="逐行閱讀預覽行距"> px';
  document.querySelector("#siddhamDocumentPreview").previousElementSibling.appendChild(previewSpacing);

  const previewRowGap = document.createElement("label");
  previewRowGap.className = "preview-spacing-control";
  previewRowGap.title = "0 為預設；負數更靠近，正數更疏。控制「一段」跟「下一段」的距離";
  previewRowGap.innerHTML = '段落間距 <input id="siddhamDocumentPreviewRowGap" type="number" min="-28" max="40" step="1" value="0" inputmode="numeric" aria-label="逐行閱讀預覽段落間距"> px';
  document.querySelector("#siddhamDocumentPreview").previousElementSibling.appendChild(previewRowGap);

  const previewWordGap = document.createElement("label");
  previewWordGap.className = "preview-spacing-control";
  previewWordGap.title = "0 為預設；負數更靠近，正數更疏";
  previewWordGap.innerHTML = '空格距離 <input id="siddhamDocumentPreviewWordGap" type="number" min="-18" max="40" step="1" value="0" inputmode="numeric" aria-label="逐行閱讀預覽空格距離"> px';
  document.querySelector("#siddhamDocumentPreview").previousElementSibling.appendChild(previewWordGap);

  window.SiddhamDocumentEditor.init({
    convertIast: text => text.split(/\r?\n/).map(iastToSiddham).join("\n"),
    formatIast: formatIastForPreview,
    setStatus
  });
  document.querySelector("#siddhamDocumentSample").textContent = "載入尊勝咒範例";
  const hidasSample = Object.assign(document.createElement("button"), {
    type: "button", id: "siddhamDocumentHidasSample", textContent: "載入 Hidas 校勘版", disabled: !window.USNISA_VIJAYA_HIDAS_IAST
  });
  document.querySelector("#siddhamDocumentSample").after(hidasSample);
  hidasSample.addEventListener("click", () => {
    const box = document.querySelector("#siddhamDocumentIast");
    box.value = window.USNISA_VIJAYA_HIDAS_IAST || "";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    setStatus("已載入佛頂尊勝陀羅尼 Hidas 校勘版（Hidas 2020，尼泊爾寫本校勘）。");
  });
})();
