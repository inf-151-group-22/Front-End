"use strict";

/* ===== Donnees (simulation localStorage) ===== */
// Simulation uniquement : verifier et hacher cote serveur plus tard.
const ADMIN_KEY = "ADMIN-2026";
const USERS_KEY = "users";
const SESSION_KEY = "ewallet_session_email";

function getUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveSession(email) {
  try {
    sessionStorage.setItem(SESSION_KEY, email);
  } catch (e) {}
}

function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}

function getSessionUser() {
  try {
    const email = sessionStorage.getItem(SESSION_KEY);
    if (!email) return null;
    return getUsers().find(function (u) { return u.email === email; }) || null;
  } catch (e) {
    return null;
  }
}

/* ===== Messages et erreurs ===== */
function clearFeedback() {
  document.querySelectorAll(".error, .message").forEach(function (p) {
    p.textContent = "";
    p.classList.remove("is-success", "is-info");
  });
  document.querySelectorAll(".is-invalid").forEach(function (el) {
    el.classList.remove("is-invalid");
  });
}

function showError(errorId, message, fieldId) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.textContent = message;
  if (fieldId) {
    const field = document.getElementById(fieldId);
    if (field) {
      field.classList.add("is-invalid");
      field.focus();
    }
  }
}

function showMessage(messageId, text, type) {
  const el = document.getElementById(messageId);
  if (!el) return;
  el.textContent = text;
  el.classList.remove("is-success", "is-info");
  el.classList.add(type === "success" ? "is-success" : "is-info");
}

function resetPasswordToggles() {
  document.querySelectorAll("[data-toggle]").forEach(function (btn) {
    const input = document.getElementById(btn.dataset.toggle);
    if (input) input.type = "password";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Afficher le mot de passe");
    btn.classList.remove("is-visible");
  });
}

/* ===== Navigation entre les écrans ===== */
function showScreen(id, options) {
  const preserveMessage = options && options.preserveMessage;
  document.querySelectorAll(".screen").forEach(function (screen) {
    screen.classList.toggle("active", screen.id === id);
  });
  if (!preserveMessage) clearFeedback();
  resetPasswordToggles();
}

document.querySelectorAll("[data-goto]").forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    showScreen(link.dataset.goto);
  });
});

/* ===== Afficher / masquer le mot de passe ===== */
document.querySelectorAll("[data-toggle]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const input = document.getElementById(btn.dataset.toggle);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.setAttribute("aria-pressed", String(show));
    btn.setAttribute(
      "aria-label",
      show ? "Masquer le mot de passe" : "Afficher le mot de passe"
    );
    btn.classList.toggle("is-visible", show);
  });
});

/* ===== Indicateur de force du mot de passe ===== */
function getPasswordStrength(pass) {
  let score = 0;
  if (pass.length >= 8) score += 1;
  if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
  if (/\d/.test(pass)) score += 1;
  if (/[^A-Za-z0-9]/.test(pass)) score += 1;
  return score;
}

function bindStrengthMeter(inputId, meterId) {
  const input = document.getElementById(inputId);
  const meter = document.getElementById(meterId);
  if (!input || !meter) return;
  const bar = meter.querySelector("span");

  input.addEventListener("input", function () {
    const value = input.value;
    if (!value) {
      bar.style.width = "0%";
      bar.dataset.level = "";
      return;
    }
    const score = getPasswordStrength(value);
    const width = Math.max(25, score * 25);
    bar.style.width = width + "%";
    bar.dataset.level = score <= 1 ? "weak" : score <= 2 ? "medium" : "strong";
  });
}

function resetStrengthMeter(meterId) {
  const meter = document.getElementById(meterId);
  if (!meter) return;
  const bar = meter.querySelector("span");
  bar.style.width = "0%";
  bar.dataset.level = "";
}

bindStrengthMeter("suPass", "suStrength");
bindStrengthMeter("adPass", "adStrength");

/* ===== Effacer l'erreur d'un champ dès que l'utilisateur modifie sa saisie ===== */
document.querySelectorAll("input").forEach(function (input) {
  input.addEventListener("input", function () {
    input.classList.remove("is-invalid");
  });
});

/* ===== Fonctions de validation ===== */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(\+237)?6\d{8}$/;

function normalizePhone(phone) {
  const clean = phone.replace(/\s/g, "");
  if (clean.startsWith("+237")) return clean.slice(4);
  return clean;
}

function validateCommon(fields) {
  const users = getUsers();
  if (fields.name.length < 3) {
    return { message: "Entrez votre nom et prénom.", fieldId: fields.nameId };
  }
  if (!EMAIL_REGEX.test(fields.email)) {
    return { message: "Adresse email invalide.", fieldId: fields.emailId };
  }
  if (!PHONE_REGEX.test(fields.phone.replace(/\s/g, ""))) {
    return { message: "Téléphone invalide (ex : 6XXXXXXXX).", fieldId: fields.phoneId };
  }
  const normalizedPhone = normalizePhone(fields.phone);
  if (fields.pass.length < 8) {
    return {
      message: "Le mot de passe doit contenir au moins 8 caractères.",
      fieldId: fields.passId
    };
  }
  if (fields.pass !== fields.pass2) {
    return {
      message: "Les mots de passe ne sont pas identiques.",
      fieldId: fields.pass2Id
    };
  }
  if (users.some(function (u) { return u.email === fields.email; })) {
    return { message: "Cet email est déjà utilisé.", fieldId: fields.emailId };
  }
  if (users.some(function (u) { return normalizePhone(u.phone || "") === normalizedPhone; })) {
    return { message: "Ce numéro de téléphone est déjà utilisé.", fieldId: fields.phoneId };
  }
  return null;
}

function openHome(user) {
  document.getElementById("homeName").textContent = user.name;
  document.getElementById("homeRole").textContent = user.role;
  document.getElementById("homePhone").textContent = user.phone ? "+237 " + normalizePhone(user.phone) : "";
  document.getElementById("homeEmail").textContent = user.email;
  saveSession(user.email);
  showScreen("home");
}

/* ===== Connexion ===== */
document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  clearFeedback();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const pass = document.getElementById("loginPassword").value;

  if (!EMAIL_REGEX.test(email)) {
    showError("loginError", "Entrez une adresse email valide.", "loginEmail");
    return;
  }
  if (pass === "") {
    showError("loginError", "Entrez votre mot de passe.", "loginPassword");
    return;
  }

  const user = getUsers().find(function (u) {
    return u.email === email && u.password === pass;
  });

  if (!user) {
    showError("loginError", "Email ou mot de passe incorrect.", "loginPassword");
    return;
  }

  e.target.reset();
  openHome(user);
});

document.getElementById("forgotLink").addEventListener("click", function (e) {
  e.preventDefault();
  clearFeedback();
  showMessage(
    "loginMessage",
    "La récupération du mot de passe sera disponible avec le back-end.",
    "info"
  );
});

/* ===== Inscription (Marchand / Client) ===== */
document.getElementById("signupForm").addEventListener("submit", function (e) {
  e.preventDefault();
  clearFeedback();

  const name = document.getElementById("suName").value.trim();
  const email = document.getElementById("suEmail").value.trim().toLowerCase();
  const phone = document.getElementById("suPhone").value.trim();
  const pass = document.getElementById("suPass").value;
  const pass2 = document.getElementById("suPass2").value;
  const roleInput = document.querySelector('input[name="role"]:checked');

  const issue = validateCommon({
    name: name,
    email: email,
    phone: phone,
    pass: pass,
    pass2: pass2,
    nameId: "suName",
    emailId: "suEmail",
    phoneId: "suPhone",
    passId: "suPass",
    pass2Id: "suPass2"
  });

  if (issue) {
    showError("signupError", issue.message, issue.fieldId);
    return;
  }
  if (!roleInput) {
    showError("signupError", "Choisissez un rôle (Marchand ou Client).");
    return;
  }

  const users = getUsers();
  users.push({
    name: name,
    email: email,
    phone: normalizePhone(phone),
    password: pass,
    role: roleInput.value
  });
  saveUsers(users);

  e.target.reset();
  resetStrengthMeter("suStrength");
  clearFeedback();
  showMessage(
    "loginMessage",
    "Compte créé avec succès (simulation). Vous pouvez maintenant vous connecter.",
    "success"
  );
  showScreen("login", { preserveMessage: true });
});

/* ===== Inscription administrateur ===== */
document.getElementById("adminForm").addEventListener("submit", function (e) {
  e.preventDefault();
  clearFeedback();

  const name = document.getElementById("adName").value.trim();
  const email = document.getElementById("adEmail").value.trim().toLowerCase();
  const phone = document.getElementById("adPhone").value.trim();
  const pass = document.getElementById("adPass").value;
  const pass2 = document.getElementById("adPass2").value;
  const key = document.getElementById("adKey").value.trim();

  const issue = validateCommon({
    name: name,
    email: email,
    phone: phone,
    pass: pass,
    pass2: pass2,
    nameId: "adName",
    emailId: "adEmail",
    phoneId: "adPhone",
    passId: "adPass",
    pass2Id: "adPass2"
  });

  if (issue) {
    showError("adminError", issue.message, issue.fieldId);
    return;
  }
  if (key !== ADMIN_KEY) {
    showError("adminError", "Identifiant administrateur incorrect.", "adKey");
    return;
  }

  const users = getUsers();
  users.push({
    name: name,
    email: email,
    phone: normalizePhone(phone),
    password: pass,
    role: "administrateur"
  });
  saveUsers(users);

  e.target.reset();
  resetStrengthMeter("adStrength");
  clearFeedback();
  showMessage(
    "loginMessage",
    "Compte administrateur créé (simulation). Vous pouvez vous connecter.",
    "success"
  );
  showScreen("login", { preserveMessage: true });
});

/* ===== Actions de démonstration sur l'accueil ===== */
document.querySelectorAll("[data-demo]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    clearFeedback();
    showMessage(
      "homeMessage",
      btn.dataset.demo + " : fonctionnalité en attente de connexion au back-end.",
      "info"
    );
  });
});

/* ===== Déconnexion ===== */
document.getElementById("logoutBtn").addEventListener("click", function () {
  clearSession();
  showScreen("login");
});

/* ===== Restauration automatique de la session simulée ===== */
(function init() {
  const activeUser = getSessionUser();
  if (activeUser) openHome(activeUser);
})();
