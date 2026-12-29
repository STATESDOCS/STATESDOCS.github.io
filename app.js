(() => {
  const SAMPLE_UBL = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:ID>ACME-DEMO-001</cbc:ID>
  <cbc:IssueDate>2026-12-29</cbc:IssueDate>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName>
        <cbc:Name>ACME Demo Fixture</cbc:Name>
      </cac:PartyName>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:LegalMonetaryTotal>
    <cbc:TaxExclusiveAmount currencyID="EUR">100.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">121.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">121.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;

  const REQUIRED_CHECKS = [
    { localName: "ID", label: "cbc:ID", ns: "CommonBasicComponents-2" },
    { localName: "IssueDate", label: "cbc:IssueDate", ns: "CommonBasicComponents-2" },
    { localName: "DocumentCurrencyCode", label: "cbc:DocumentCurrencyCode", ns: "CommonBasicComponents-2" },
    { localName: "AccountingSupplierParty", label: "cac:AccountingSupplierParty", ns: "CommonAggregateComponents-2" },
    { localName: "LegalMonetaryTotal", label: "cac:LegalMonetaryTotal", ns: "CommonAggregateComponents-2" }
  ];

  const input = document.getElementById("xml-input");
  const output = document.getElementById("check-output");
  const loadBtn = document.getElementById("load-sample");
  const runBtn = document.getElementById("run-check");
  const clearBtn = document.getElementById("clear-xml");

  function findFirstNode(doc, localName, nsHint) {
    const all = doc.getElementsByTagName("*");
    for (let i = 0; i < all.length; i += 1) {
      const node = all[i];
      if (node.localName === localName) {
        if (!nsHint || !node.namespaceURI || node.namespaceURI.indexOf(nsHint) !== -1) {
          return node;
        }
      }
    }
    return null;
  }

  function renderResult(summaryText, isOk, items) {
    output.innerHTML = "";
    const summary = document.createElement("div");
    summary.className = isOk ? "status-ok" : "status-err";
    summary.textContent = summaryText;
    output.appendChild(summary);

    if (items && items.length > 0) {
      const ul = document.createElement("ul");
      ul.className = "check-list";
      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = item.ok ? "status-ok" : "status-err";
        li.textContent = (item.ok ? "[PASS] " : "[MISSING] ") + item.label + (item.preview ? " = " + item.preview : "");
        ul.appendChild(li);
      });
      output.appendChild(ul);
    }
  }

  function runCheck() {
    const raw = (input.value || "").trim();
    if (!raw) {
      renderResult("No XML input provided. Load the synthetic sample first.", false, []);
      return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "application/xml");
    const parseErr = doc.getElementsByTagName("parsererror")[0];
    if (parseErr) {
      renderResult("XML parse error: document is not well-formed XML.", false, []);
      return;
    }

    const results = REQUIRED_CHECKS.map((chk) => {
      const node = findFirstNode(doc, chk.localName, chk.ns);
      if (!node) {
        return { ok: false, label: chk.label, preview: "" };
      }
      const txt = (node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 48);
      return { ok: true, label: chk.label, preview: txt };
    });

    const passed = results.filter((r) => r.ok).length;
    const allOk = passed === REQUIRED_CHECKS.length;
    renderResult(
      `Structural check complete: ${passed}/${REQUIRED_CHECKS.length} required UBL 2.1 elements found.`,
      allOk,
      results
    );
  }

  loadBtn.addEventListener("click", () => {
    input.value = SAMPLE_UBL;
    renderResult("Synthetic fixture ACME-DEMO-001 loaded. Click 'Run Sample Check'.", true, []);
  });

  runBtn.addEventListener("click", runCheck);

  clearBtn.addEventListener("click", () => {
    input.value = "";
    renderResult("Cleared. Ready for input.", true, []);
  });

  input.value = SAMPLE_UBL;
})();
