const state = { customer: {}, category: "Health Insurance", plan: "Family Secure", cover: 1000000, duration: 1, premium: 8210, loggedIn: false };
const $ = (id) => document.getElementById(id);
const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
function showPage(name) {
  if (!state.loggedIn && name !== "login") name = "login";
  if (state.loggedIn && name === "login") {
    // Login is also the logout destination.
  }
  document.body.classList.toggle("logged-in", state.loggedIn);
  document.body.classList.toggle("logged-out", !state.loggedIn);
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === "page-" + name));
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
  $("mainNav").classList.remove("open");
  if (name === "quote") renderPlans();
  if (name === "review") renderReview();
  if (name === "summary") renderSummary();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function go(name) {
  if (!state.loggedIn && name !== "login") return;
  location.hash = name;
  showPage(name);
}
function route() {
  const valid = ["login","home","plans","details","quote","review","summary","support"];
  let name = location.hash.replace("#","") || "login";
  if (!valid.includes(name)) name = "login";
  if (!state.loggedIn) name = "login";
  showPage(name);
}
document.querySelectorAll("[data-go]").forEach(el => el.addEventListener("click", () => go(el.dataset.go)));
document.querySelectorAll("[data-category]").forEach(el => el.addEventListener("click", () => {
  state.category = el.dataset.category;
  if ($("category")) $("category").value = state.category;
  go("details");
}));
document.querySelectorAll("[data-nav]").forEach(el => el.addEventListener("click", e => {
  e.preventDefault();
  if (el.dataset.nav === "login") {
    state.loggedIn = false;
    $("loginForm").reset();
    $("loginError").textContent = "";
    location.hash = "login";
    showPage("login");
    return;
  }
  go(el.dataset.nav);
}));
$("menuToggle").addEventListener("click", () => $("mainNav").classList.toggle("open"));
$("togglePassword").addEventListener("click", () => {
  const field = $("loginPassword");
  field.type = field.type === "password" ? "text" : "password";
  $("togglePassword").textContent = field.type === "password" ? "Show" : "Hide";
});
$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  if (username !== "testuser" || password !== "Perfect@123") {
    $("loginError").textContent = "Invalid username or password. Please try again.";
    return;
  }
  state.loggedIn = true;
  $("loginError").textContent = "";
  location.hash = "home";
  showPage("home");
});
window.addEventListener("hashchange", route);
function setError(input, message) {
  input.classList.toggle("invalid", Boolean(message));
  const error = input.parentElement.querySelector(".error");
  if (error) error.textContent = message || "";
}
function validateDetails() {
  const required = ["fullName","dob","email","mobile","category","address","city","pin"];
  let valid = true;
  required.forEach(id => {
    const input = $(id); let message = "";
    const value = input.value.trim();
    if (!value) message = "This field is required.";
    else if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Enter a valid email address.";
    else if (id === "mobile" && !/^[6-9]\d{9}$/.test(value)) message = "Enter a valid 10-digit Indian mobile number.";
    else if (id === "pin" && !/^\d{6}$/.test(value)) message = "PIN code must contain 6 digits.";
    else if (id === "fullName" && value.length < 2) message = "Enter at least 2 characters.";
    else if (id === "dob") {
      const match = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (!match) message = "Enter date as DD-MM-YYYY.";
      else {
        const day = Number(match[1]), month = Number(match[2]), year = Number(match[3]);
        const date = new Date(year, month - 1, day);
        if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) message = "Enter a valid date.";
        else if (date > new Date()) message = "Date of birth cannot be in the future.";
      }
    }
    setError(input, message); if (message) valid = false;
  });
  const gender = document.querySelector('input[name="gender"]:checked');
  const genderError = $("genderError");
  genderError.textContent = gender ? "" : "Please select a gender.";
  if (!gender) valid = false;
  $("consentError").textContent = $("consent").checked ? "" : "Please confirm the information.";
  if (!$("consent").checked) valid = false;
  return valid;
}
$("detailsForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!validateDetails()) return;
  const ids = ["fullName","dob","gender","email","mobile","category","address","city","pin","income","cover"];
  ids.forEach(id => state.customer[id] = id === "gender"
    ? document.querySelector('input[name="gender"]:checked')?.value || ""
    : id === "dob" ? $("dob").value.trim() : $(id).value);
  state.category = state.customer.category;
  state.cover = Number(state.customer.cover || 1000000);
  $("quoteCover").value = String(state.cover);
  $("quoteCategory").textContent = state.category;
  go("quote");
});
$("detailsForm").addEventListener("reset", () => {
  setTimeout(() => { document.querySelectorAll("#detailsForm .error").forEach(e => e.textContent = ""); document.querySelectorAll("#detailsForm .invalid").forEach(e => e.classList.remove("invalid")); $("consentError").textContent = ""; }, 0);
});

const plans = [
  { name: "Essential Care", tag: "EVERYDAY ESSENTIALS", factor: 0.0052, desc: "Practical cover for everyday peace of mind", benefits: ["Hospitalisation cover","Pre & post hospitalisation","Network support"] },
  { name: "Family Secure", tag: "MOST POPULAR", factor: 0.00821, desc: "A balanced sample plan for family protection", benefits: ["Family protection options","Hospitalisation cover","Preventive care benefits"] },
  { name: "Complete Protection", tag: "ENHANCED COVER", factor: 0.01245, desc: "Broader illustrative protection benefits", benefits: ["Higher coverage options","Enhanced benefit package","Additional support services"] }
];
function calcPremium(planName = state.plan) {
  const p = plans.find(x => x.name === planName) || plans[1];
  const cover = Number($("quoteCover")?.value || state.cover || 1000000);
  const duration = Number($("duration")?.value || state.duration || 1);
  let categoryFactor = state.category === "Term Life Insurance" ? 0.65 : 1;
  const total = Math.max(399, Math.round(cover * p.factor * categoryFactor * (1 + (duration - 1) * 0.88)));
  return { base: Math.round(total / 1.18), gst: total - Math.round(total / 1.18), total, cover, duration };
}
function renderPlans() {
  $("quoteCategory").textContent = state.category;
  if ($("quoteCover")) $("quoteCover").value = String(state.cover || 1000000);
  const container = $("planGrid");
  container.innerHTML = plans.map(p => {
    const amount = calcPremium(p.name).total;
    return `<article class="plan-card ${state.plan === p.name ? "selected" : ""}" data-plan-card="${p.name}">
      <span class="pill">${p.tag}</span><h3>${p.name}</h3><p>${p.desc}</p>
      <div class="price">${money(amount)} <small>/ year*</small></div>
      <ul>${p.benefits.map(b => `<li>${b}</li>`).join("")}</ul>
      <button class="btn ${state.plan === p.name ? "primary" : "secondary"}" data-select-plan="${p.name}">${state.plan === p.name ? "Selected ✓" : "Select plan"}</button>
    </article>`;
  }).join("");
  container.querySelectorAll("[data-select-plan]").forEach(btn => btn.addEventListener("click", () => {
    state.plan = btn.dataset.selectPlan; renderPlans();
  }));
}
["quoteCover","duration","planType"].forEach(id => $(id).addEventListener("change", () => {
  if (id === "quoteCover") state.cover = Number($("quoteCover").value);
  if (id === "duration") state.duration = Number($("duration").value);
  if (id === "planType") state.plan = $("planType").value;
  renderPlans();
}));
$("reviewQuote").addEventListener("click", () => {
  state.cover = Number($("quoteCover").value); state.duration = Number($("duration").value);
  go("review");
});
function renderReview() {
  const p = plans.find(x => x.name === state.plan) || plans[1];
  const v = calcPremium(p.name); state.premium = v.total;
  $("reviewPlanName").textContent = p.name;
  $("reviewPlanDesc").textContent = p.desc;
  $("reviewCover").textContent = $("quoteCover").selectedOptions[0].textContent;
  $("reviewDuration").textContent = `${$("duration").value} year${Number($("duration").value)>1?"s":""}`;
  $("reviewCategory").textContent = state.category;
  $("premiumTotal").innerHTML = `${money(v.total)} <small>/ year</small>`;
  $("basePremium").textContent = money(v.base);
  $("gstPremium").textContent = money(v.gst);
  $("totalPremium").textContent = money(v.total);
}
$("toSummary").addEventListener("click", () => go("summary"));
function addDetail(dl, label, value) {
  const dt = document.createElement("dt"); dt.textContent = label;
  const dd = document.createElement("dd"); dd.textContent = value || "Not provided";
  dl.append(dt, dd);
}
function renderSummary() {
  const p = plans.find(x => x.name === state.plan) || plans[1];
  const personal = $("personalSummary"), plan = $("planSummary");
  personal.innerHTML = ""; plan.innerHTML = "";
  const c = state.customer;
  [["Full name",c.fullName],["Date of birth",c.dob],["Gender",c.gender],["Email",c.email],["Mobile",c.mobile],["Address",c.address],["City",c.city],["PIN code",c.pin],["Annual income",c.income]].forEach(([k,v])=>addDetail(personal,k,v));
  [["Insurance type",state.category],["Selected plan",p.name],["Coverage amount",money(state.cover)],["Policy duration",`${state.duration} year${state.duration>1?"s":""}`],["Plan description",p.desc]].forEach(([k,v])=>addDetail(plan,k,v));
  $("summaryPremium").textContent = money(state.premium || calcPremium().total);
}
$("submitApplication").addEventListener("click", () => {
  if (!$("declaration").checked) { $("declarationError").textContent = "Please confirm the demo declaration before submitting."; return; }
  $("declarationError").textContent = "";
  // After submission, replace the summary and action buttons with a final success screen.
  document.querySelector("#page-summary .success-banner").hidden = true;
  document.querySelector("#page-summary .summary-grid").hidden = true;
  document.querySelector("#page-summary .declaration").hidden = true;
  $("submissionMessage").hidden = false;
  $("submissionMessage").scrollIntoView({ behavior: "smooth", block: "center" });
});
$("supportForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!$("supportForm").reportValidity()) return;
  $("supportNotice").hidden = false;
  $("supportNotice").textContent = "Thank you! Your enquiry has been recorded on this page only. No message was sent to a server.";
  $("supportForm").reset();
});
