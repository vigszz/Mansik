"use strict";

// Set this to your FastAPI base URL if you change its host or port.
window.AFTER_THE_SCROLL_API_URL = "https://mansik-health-score-crdi.onrender.com";


const form = document.querySelector("#profile");
const sections = document.querySelector("#sections");
const statusBox = document.querySelector("#form-status");
const submit = document.querySelector("#submit");
const result = document.querySelector("#result");
const resultBody = document.querySelector("#result-body");
const initialResult = resultBody.cloneNode(true);
const apiBase = (window.AFTER_THE_SCROLL_API_URL || "https://mansik-health-score-crdi.onrender.com").replace(/\/+$/, "");

const groups = [
  {title: "About you", icon: "person", fields: [
    {key: "Age", label: "Age", number: true, integer: true, min: 10, max: 100, hint: "Enter your age"},
    {key: "Gender", label: "Gender", options: ["Male", "Female"]},
    {key: "Country", label: "Country", hint: "Search or type a country"},
    {key: "Academic_Level", label: "Academic level", options: ["undergraduate", "Graduate", "High school"]}
  ]},
  {title: "Social media habits", icon: "phone", fields: [
    {key: "Most_Used_Platform", label: "Most used platform", options: ["Facebook", "LinkedIn", "Instagram", "Snapchat", "Twitter", "YouTube", "TikTok", "LINE", "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"]},
    {key: "Purpose_Of_Use", label: "Main purpose of use", options: ["Networking", "Education", "Entertainment", "News"]},
    {key: "Avg_Daily_Usage_Hours", label: "Daily social media use", number: true, min: 0, max: 24, hours: true},
    {key: "Daily_Unlocks", label: "Daily phone unlocks", number: true, integer: true, min: 0, hint: "Enter daily unlocks"}
  ]},
  {title: "Daily routine", icon: "sun", fields: [
    {key: "Study_Hours", label: "Daily study time", number: true, min: 0, max: 24, hours: true},
    {key: "Physical_Activity_Hours", label: "Daily physical activity", number: true, min: 0, max: 2, hours: true},
    {key: "Sleep_Hours_Per_Night", label: "Sleep per night", number: true, min: 0, max: 24, hours: true},
    {key: "Stress_Level", label: "Stress level", pills: ["Low", "Medium", "High", "Very High"]}
  ]}
];
const fields = groups.flatMap(group => group.fields);
const byKey = new Map(fields.map(field => [field.key, field]));

function fieldMarkup(field) {
  const {key, label, options, pills, number, min, max, integer, hours, hint} = field;
  const message = '<p id="' + key + '-error" class="field-message" hidden></p>';
  const described = 'aria-describedby="' + key + '-error"';
  if (pills) {
    return `<fieldset class="field stress" id="${key}"><legend>${label}</legend>
      <div class="pills">${pills.map(value => `<label class="pill"><input required type="radio" name="${key}" value="${value}" ${described}><span>${value}</span></label>`).join("")}</div>${message}</fieldset>`;
  }
  let control;
  if (options) {
    control = `<select required id="${key}" name="${key}" ${described}><option value="" disabled selected>Select ${({Most_Used_Platform:"platform",Purpose_Of_Use:"purpose"})[key] || label.toLowerCase()}</option>${options.map(value => `<option value="${value}">${value === "undergraduate" ? "Undergraduate" : value}</option>`).join("")}</select>`;
  } else {
    const attributes = number ? `type="number" min="${min}" ${max === undefined ? "" : 'max="' + max + '"'} step="${integer ? "1" : "any"}" inputmode="${integer ? "numeric" : "decimal"}"` : 'type="text" list="countries" autocomplete="country-name"';
    control = `<input required id="${key}" name="${key}" ${attributes} ${described} placeholder="${hint || min + '–' + max}">${hours ? '<span class="unit">hours</span>' : ""}`;
  }
  return `<div class="field"><label for="${key}">${label}${hours ? '<span class="sr-only"> in hours</span>' : ""}</label><div class="control ${options ? 'select' : hours ? 'with-unit' : ''}">${control}</div>${message}</div>`;
}

sections.innerHTML = groups.map(group => `<section class="form-section" aria-labelledby="heading-${group.icon}">
  <div class="section-title"><span class="medallion"><svg aria-hidden="true" class="icon"><use href="#${group.icon}"/></svg></span><h2 id="heading-${group.icon}">${group.title}</h2></div>
  <div class="fields">${group.fields.map(fieldMarkup).join("")}</div></section>`).join("");

const countries = document.createElement("datalist");
countries.id = "countries";
// Suggestions use the backend's spellings for its named country groups.
const countryNames = ["Afghanistan", "Albania", "Algeria", "American Samoa", "Andorra", "Angola", "Anguilla", "Antarctica", "Antigua and Barbuda", "Argentina", "Armenia", "Aruba", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bermuda", "Bhutan", "Bolivia", "Bonaire, Sint Eustatius and Saba", "Bosnia and Herzegovina", "Botswana", "Bouvet Island", "Brazil", "British Indian Ocean Territory", "Brunei Darussalam", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Cayman Islands", "Central African Republic", "Chad", "Chile", "China", "Christmas Island", "Cocos (Keeling) Islands", "Colombia", "Comoros", "Congo", "Congo, The Democratic Republic of the", "Cook Islands", "Costa Rica", "Croatia", "Cuba", "Curaçao", "Cyprus", "Czechia", "Côte d'Ivoire", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Falkland Islands (Malvinas)", "Faroe Islands", "Fiji", "Finland", "France", "French Guiana", "French Polynesia", "French Southern Territories", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Gibraltar", "Greece", "Greenland", "Grenada", "Guadeloupe", "Guam", "Guatemala", "Guernsey", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Heard Island and McDonald Islands", "Holy See (Vatican City State)", "Honduras", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Isle of Man", "Israel", "Italy", "Jamaica", "Japan", "Jersey", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Macao", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Martinique", "Mauritania", "Mauritius", "Mayotte", "Mexico", "Micronesia, Federated States of", "Moldova", "Monaco", "Mongolia", "Montenegro", "Montserrat", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Caledonia", "New Zealand", "Nicaragua", "Niger", "Nigeria", "Niue", "Norfolk Island", "North Korea", "North Macedonia", "Northern Mariana Islands", "Norway", "Oman", "Pakistan", "Palau", "Palestine, State of", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Pitcairn", "Poland", "Portugal", "Puerto Rico", "Qatar", "Romania", "Russian Federation", "Rwanda", "Réunion", "Saint Barthélemy", "Saint Helena, Ascension and Tristan da Cunha", "Saint Kitts and Nevis", "Saint Lucia", "Saint Martin (French part)", "Saint Pierre and Miquelon", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Sint Maarten (Dutch part)", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Georgia and the South Sandwich Islands", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Svalbard and Jan Mayen", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tokelau", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Turks and Caicos Islands", "Tuvalu", "UK", "USA", "Uganda", "Ukraine", "United Arab Emirates", "United States Minor Outlying Islands", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam", "Virgin Islands, British", "Virgin Islands, U.S.", "Wallis and Futuna", "Western Sahara", "Yemen", "Zambia", "Zimbabwe", "Åland Islands", "Other"];
for (const name of countryNames) countries.append(new Option(name, name));
form.append(countries);

function fieldError(key, message) {
  const error = document.getElementById(key + "-error");
  error.textContent = message;
  error.hidden = !message;
  form.querySelectorAll('[name="' + key + '"]').forEach(input => {
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  });
}

function showStatus(message) {
  statusBox.hidden = !message;
  statusBox.textContent = message;
}

function readProfile() {
  const values = new FormData(form);
  const payload = {};
  let firstInvalid;
  for (const field of fields) {
    const {key, min, max, integer} = field;
    const raw = (values.get(key) || "").trim();
    const input = form.querySelector('[name="' + key + '"]');
    let message = "";
    if (input.validity.badInput) message = "Enter a valid number.";
    else if (!raw) message = field.options || field.pills ? "Choose an option." : "Enter a value.";
    else if (field.number) {
      const value = input.valueAsNumber;
      if (!Number.isFinite(value)) message = "Enter a valid number.";
      else if (integer && !Number.isInteger(value)) message = "Enter a whole number.";
      else if (value < min || (max !== undefined && value > max)) {
        message = max === undefined ? `Enter ${min} or more.` : `Enter a value from ${min} to ${max}.`;
      }
      payload[key] = value;
    } else payload[key] = raw;
    fieldError(key, message);
    if (message && !firstInvalid) firstInvalid = input;
  }
  if (!firstInvalid) return payload;
  showStatus("Check the highlighted answers and try again.");
  firstInvalid.focus();
  return null;
}

function showValidation(details) {
  let firstKey;
  const general = [];
  for (const issue of Array.isArray(details) ? details : []) {
    const key = Array.isArray(issue?.loc) && issue.loc.find(item => byKey.has(item));
    const message = typeof issue?.msg === "string" ? issue.msg : "Check this value.";
    if (key) {
      fieldError(key, message);
      firstKey ||= key;
    } else general.push(message);
  }
  showStatus(general.join(" ") || (firstKey ? "Check the highlighted answers and try again." : "The API could not validate this profile. Review the answers and try again."));
  return firstKey ? form.querySelector('[name="' + firstKey + '"]') : statusBox;
}

function clearResult() {
  resultBody.replaceChildren(...initialResult.cloneNode(true).childNodes);
}

form.addEventListener("input", event => {
  if (!byKey.has(event.target.name)) return;
  fieldError(event.target.name, "");
  showStatus("");
  if (resultBody.querySelector(".score")) clearResult();
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  showStatus("");
  const payload = readProfile();
  if (!payload) return;
  clearResult();
  const controls = Array.from(form.querySelectorAll("input, select, button"));
  controls.forEach(control => control.disabled = true);
  submit.textContent = "Calculating…";
  result.setAttribute("aria-busy", "true");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let focusAfter;
  let success = false;
  try {
    const response = await fetch(apiBase + "/predict", {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload), signal: controller.signal, credentials: "omit"
    });
    const body = await response.json().catch(() => null);
    if (response.status === 422) {
      focusAfter = showValidation(body?.detail);
    } else if (!response.ok) {
      showStatus(`The API returned an error (HTTP ${response.status}). Your answers are saved on this page. Please try again.`);
    } else if (!Number.isFinite(body?.predicted_mental_health_score)) {
      showStatus("The API response was missing a numeric survey score. Check the prediction endpoint and try again.");
    } else {
      const score = document.createElement("p");
      score.className = "score";
      score.textContent = body.predicted_mental_health_score.toFixed(2);
      const label = document.createElement("p");
      label.className = "score-label";
      label.textContent = "Estimated survey score";
      resultBody.replaceChildren(score, label);
      success = true;
    }
  } catch (error) {
    showStatus(error.name === "AbortError" ? "The prediction took too long. Your answers are still here. Please try again." : `Couldn’t reach FastAPI at ${apiBase}. Check that your backend is running, then try again.`);
  } finally {
    clearTimeout(timer);
    controls.forEach(control => control.disabled = false);
    submit.textContent = "Estimate my score";
    result.removeAttribute("aria-busy");
  }
  if (success && window.matchMedia("(max-width:720px)").matches) {
    result.focus({preventScroll: true});
    result.scrollIntoView({block:"start", behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  } else if (!success) (focusAfter || statusBox).focus();
});

const about = document.querySelector("#about");
document.querySelector("#about-open").addEventListener("click", () => about.showModal());
document.querySelector("#close").addEventListener("click", () => about.close());
