/* Cash Offer UK MVP
   - Landing page: reg/VIN + postcode + finance toggle -> store to localStorage and route to intake
   - Intake page: simple stepper + photo previews + payload JSON output
   - No backend calls (demo). Replace submit handlers with your API integration.
*/

const LS_KEY = "out_uk_cashoffer_lead_v1";

function qs(sel, root=document){ return root.querySelector(sel); }
function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

function cleanReg(value){
  if(!value) return "";
  let v = value.toUpperCase().replace(/\s+/g,"").replace(/[^A-Z0-9]/g,"");
  // UK plates are often 7 chars; add a space after 4 if length >= 6
  if(v.length >= 6){
    v = v.slice(0,4) + " " + v.slice(4);
  }
  return v.trim().slice(0,8);
}

function cleanVIN(value){
  if(!value) return "";
  return value.toUpperCase().replace(/\s+/g,"").replace(/[^A-Z0-9]/g,"").slice(0,17);
}

function cleanPostcode(value){
  if(!value) return "";
  let v = value.toUpperCase().replace(/\s+/g," ").trim();
  v = v.replace(/\s+/g," ");
  // Try to ensure a space before last 3 chars when plausible
  const compact = v.replace(/\s+/g,"");
  if(compact.length >= 5){
    const out = compact.slice(0, compact.length-3);
    const inn = compact.slice(-3);
    v = out + " " + inn;
  }
  return v.trim().slice(0,10);
}

function setChipGroup(groupName, value){
  qsa(`[data-chip="${groupName}"]`).forEach(btn=>{
    const active = btn.getAttribute("data-value") === value;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function getLead(){
  try{ return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); }
  catch(e){ return {}; }
}
function setLead(obj){
  localStorage.setItem(LS_KEY, JSON.stringify(obj));
}

function toIntake(){
  window.location.href = "intake.html";
}

function openModal(which){
  const modal = qs("#modal");
  if(!modal) return;
  const title = qs("#modalTitle");
  const body = qs("#modalBody");

  const terms = {
    title: "Terms (MVP)",
    html: `
      <p>This is a holding-page MVP for UK cash offer requests. Submitting a request does not guarantee an offer.</p>
      <ul>
        <li>Offers (if any) are provided by independent third-party buyers.</li>
        <li>Final price may change after inspection or if information is inaccurate.</li>
        <li>You can request deletion of your data at any time.</li>
      </ul>
      <p class="muted">Replace this modal with your production legal copy.</p>
    `
  };
  const privacy = {
    title: "Privacy (MVP)",
    html: `
      <p>We only use your information to obtain offers from relevant UK buyers. We do not sell personal data.</p>
      <ul>
        <li>Data stored locally in this demo (your browser).</li>
        <li>In production, data should be transmitted securely (HTTPS) and retained only as needed.</li>
      </ul>
      <p class="muted">Replace this modal with your production GDPR policy.</p>
    `
  };

  const map = {terms, privacy};
  const m = map[which] || privacy;
  title.textContent = m.title;
  body.innerHTML = m.html;

  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function closeModal(){
  const modal = qs("#modal");
  if(!modal) return;
  modal.classList.remove("is-open");
  document.body.style.overflow = "";
}

// Expose for inline handlers
window.openModal = openModal;

function initLanding(){
  const form = qs("#startForm");
  if(!form) return;

  const regInput = qs("#regInput");
  const vinWrap = qs("#vinWrap");
  const vinInput = qs("#vinInput");
  const useVinBtn = qs("#useVinBtn");
  const postcodeInput = qs("#postcodeInput");

  regInput?.addEventListener("input", (e)=>{
    const v = cleanReg(e.target.value);
    e.target.value = v;
  });
  vinInput?.addEventListener("input", (e)=>{
    const v = cleanVIN(e.target.value);
    e.target.value = v;
  });
  postcodeInput?.addEventListener("input", (e)=>{
    const v = cleanPostcode(e.target.value);
    e.target.value = v;
  });

  useVinBtn?.addEventListener("click", ()=>{
    vinWrap.classList.toggle("hidden");
    if(!vinWrap.classList.contains("hidden")) vinInput.focus();
  });

  // Chip groups
  qsa('[data-chip="finance"]').forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const val = btn.getAttribute("data-value");
      qs("#financeOutstanding").value = val;
      setChipGroup("finance", val);
      const details = qs("#financeDetails");
      if(val === "yes") details.classList.remove("hidden");
      else details.classList.add("hidden");
    });
  });

  // Modal close
  qs("#modalCloseBtn")?.addEventListener("click", closeModal);
  qs("#modal")?.addEventListener("click", (e)=>{
    if(e.target?.id === "modal") closeModal();
  });
  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape") closeModal();
  });

  qs("#openChatBtn")?.addEventListener("click", ()=>{
    alert("Chat placeholder. In production, embed Crisp / Intercom / your AI chat here.");
  });

  // Footer year
  const yearEl = qs("#year");
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const reg = cleanReg(regInput.value);
    const vin = cleanVIN(vinInput.value);
    const postcode = cleanPostcode(postcodeInput.value);
    const financeOutstanding = qs("#financeOutstanding").value;

    if(!reg && !vin){
      alert("Please enter your reg or VIN.");
      regInput.focus();
      return;
    }
    if(!postcode){
      alert("Please enter your postcode.");
      postcodeInput.focus();
      return;
    }

    const lead = {
      source: "cash-offer-uk-mvp",
      createdAt: new Date().toISOString(),
      reg: reg || null,
      vin: vin || null,
      postcode,
      financeOutstanding,
      financeType: qs("#financeType")?.value || null,
      settlementAmountGBP: (qs("#settlement")?.value || "").trim() || null,
      financeCompany: (qs("#financeCompany")?.value || "").trim() || null,
      agreementNo: (qs("#agreementNo")?.value || "").trim() || null
    };
    setLead(lead);
    toIntake();
  });
}

function initIntake(){
  const form = qs("#intakeForm");
  if(!form) return;

  const lead = getLead();
  qs("#sumReg").textContent = lead.reg || "—";
  qs("#sumVin").textContent = lead.vin || "—";
  qs("#sumPostcode").textContent = lead.postcode || "—";
  qs("#sumFinance").textContent = lead.financeOutstanding === "yes" ? "Yes" : "No";

  const steps = qsa(".stepper");
  let step = 1;

  function showStep(n){
    step = n;
    steps.forEach(s=>{
      const sn = Number(s.getAttribute("data-step"));
      s.classList.toggle("hidden", sn !== step);
    });
    const bar = qs("#progressBar");
    if(bar){
      const pct = Math.max(1, Math.min(4, step)) / 4 * 100;
      bar.style.width = pct + "%";
    }
    window.scrollTo({top:0, behavior:"smooth"});
  }

  // chips inside intake
  function bindChips(group, hiddenId, onChange){
    qsa(`[data-chip="${group}"]`).forEach(btn=>{
      btn.addEventListener("click", ()=>{
        const val = btn.getAttribute("data-value");
        qs(`#${hiddenId}`).value = val;
        setChipGroup(group, val);
        onChange?.(val);
      });
    });
  }
  bindChips("v5c", "v5cPresent");
  bindChips("plate", "privatePlate", (val)=>{
    const hint = qs("#plateHint");
    if(hint) hint.style.display = val === "yes" ? "block" : "none";
  });
  bindChips("smoked", "smokedIn");
  bindChips("rash", "wheelRash");

  // prev/next
  qsa("[data-next]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      if(step === 1){
        // basic validation for required mileage
        const mileage = form.querySelector('input[name="mileage"]');
        if(mileage && !mileage.value.trim()){
          alert("Please enter mileage.");
          mileage.focus();
          return;
        }
      }
      showStep(Math.min(4, step+1));
    });
  });
  qsa("[data-prev]").forEach(btn=>{
    btn.addEventListener("click", ()=> showStep(Math.max(1, step-1)));
  });

  // photo previews
  const photoInput = qs("#photoInput");
  const thumbs = qs("#thumbs");
  const photoData = [];
  photoInput?.addEventListener("change", async ()=>{
    thumbs.innerHTML = "";
    photoData.length = 0;
    const files = Array.from(photoInput.files || []).slice(0, 20);
    for(const f of files){
      const url = URL.createObjectURL(f);
      photoData.push({name:f.name, type:f.type, size:f.size});
      const div = document.createElement("div");
      div.className = "thumb";
      const img = document.createElement("img");
      img.src = url;
      img.alt = f.name;
      div.appendChild(img);
      thumbs.appendChild(div);
    }
  });

  function formToObject(formEl){
    const fd = new FormData(formEl);
    const obj = {};
    for(const [k,v] of fd.entries()){
      if(k in obj){
        if(!Array.isArray(obj[k])) obj[k] = [obj[k]];
        obj[k].push(v);
      } else {
        obj[k] = v;
      }
    }
    return obj;
  }

  form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = formToObject(form);
    const payload = {
      ...lead,
      vehicle: {
        mileageMiles: data.mileage || null,
        plateYear: data.plateYear || null,
        motExpiry: data.motExpiry || null,
        serviceHistory: data.serviceHistory || null,
      },
      ownership: {
        v5cPresent: data.v5cPresent || "yes",
        privatePlate: data.privatePlate || "no",
        keys: data.keys || null,
        accidents: data.accidents || null,
      },
      condition: {
        smokedIn: data.smokedIn || "no",
        wheelRash: data.wheelRash || "no",
        tyres: data.tyres || null,
        notes: data.notes || null,
      },
      media: {
        photos: photoData,
        videoUrl: data.videoUrl || null
      },
      seller: {
        name: data.name || null,
        phone: data.phone || null,
        email: data.email || null
      },
      submittedAt: new Date().toISOString()
    };

    // Save payload locally (demo)
    localStorage.setItem("out_uk_cashoffer_payload_v1", JSON.stringify(payload, null, 2));

    // Show success
    qs("#successCard").classList.remove("hidden");
    qs(".card").classList.add("hidden");
    qs("#payloadOut").textContent = JSON.stringify(payload, null, 2);

    qs("#downloadBtn")?.addEventListener("click", ()=>{
      const blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "onlyusedtesla-uk-cashoffer.json";
      a.click();
    });
  });

  showStep(1);
}

document.addEventListener("DOMContentLoaded", ()=>{
  initLanding();
  initIntake();
});
