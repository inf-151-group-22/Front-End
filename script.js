"use strict";
 
/* ===== Données (simulation avec localStorage) ===== */
// ATTENTION : simulation uniquement. Dans le vrai projet, la clé admin
// et les mots de passe doivent être vérifiés et hachés côté serveur.
const ADMIN_KEY = "ADMIN-2026";
 
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("users")) || [];
  } catch (e) {
    return [];
  }
}
 
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
 
/* ===== Navigation entre les écrans ===== */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(function (screen) {
    screen.classList.toggle("active", screen.id === id);
  });
  document.querySelectorAll(".error").forEach(function (p) {
    p.textContent = "";
  });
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
    input.type = input.type === "password" ? "text" : "password";
  });
});
 
/* ===== Fonctions de validation ===== */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(\+237)?6\d{8}$/;
 
function validateCommon(name, email, phone, pass, pass2) {
  if (name.length < 3) return "Entrez votre nom et prénom.";
  if (!EMAIL_REGEX.test(email)) return "Adresse email invalide.";
  if (!PHONE_REGEX.test(phone.replace(/\s/g, ""))) {
    return "Téléphone invalide (ex : 6XXXXXXXX).";
  }
  if (pass.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
  if (pass !== pass2) return "Les mots de passe ne sont pas identiques.";
  if (getUsers().some(function (u) { return u.email === email; })) {
    return "Cet email est déjà utilisé.";
  }
  return "";
}
 
function openHome(user) {
  document.getElementById("homeName").textContent = user.name;
  document.getElementById("homeRole").textContent = user.role;
  showScreen("home");
}
 
/* ===== Connexion ===== */
document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const pass = document.getElementById("loginPassword").value;
  const error = document.getElementById("loginError");
 
  if (!EMAIL_REGEX.test(email) || pass === "") {
    error.textContent = "Entrez votre email et votre mot de passe.";
    return;
  }
 
  const user = getUsers().find(function (u) {
    return u.email === email && u.password === pass;
  });
 
  if (!user) {
    error.textContent = "Email ou mot de passe incorrect.";
    return;
  }
  e.target.reset();
  openHome(user);
});
 
document.getElementById("forgotLink").addEventListener("click", function (e) {
  e.preventDefault();
  alert("Fonction de récupération du mot de passe : à venir.");
});
 
/* ===== Inscription (Marchand / Client) ===== */
document.getElementById("signupForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("suName").value.trim();
  const email = document.getElementById("suEmail").value.trim().toLowerCase();
  const phone = document.getElementById("suPhone").value.trim();
  const pass = document.getElementById("suPass").value;
  const pass2 = document.getElementById("suPass2").value;
  const roleInput = document.querySelector('input[name="role"]:checked');
  const error = document.getElementById("signupError");
 
  let message = validateCommon(name, email, phone, pass, pass2);
  if (!message && !roleInput) message = "Choisissez un rôle (Marchand ou Client).";
  if (message) {
    error.textContent = message;
    return;
  }
 
  const users = getUsers();
  users.push({ name: name, email: email, phone: phone, password: pass, role: roleInput.value });
  saveUsers(users);
 
  e.target.reset();
  alert("Compte créé avec succès (simulation). Vous pouvez vous connecter.");
  showScreen("login");
});
 
/* ===== Inscription administrateur ===== */
document.getElementById("adminForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("adName").value.trim();
  const email = document.getElementById("adEmail").value.trim().toLowerCase();
  const phone = document.getElementById("adPhone").value.trim();
  const pass = document.getElementById("adPass").value;
  const pass2 = document.getElementById("adPass2").value;
  const key = document.getElementById("adKey").value.trim();
  const error = document.getElementById("adminError");
 
  let message = validateCommon(name, email, phone, pass, pass2);
  if (!message && key !== ADMIN_KEY) message = "Identifiant administrateur incorrect.";
  if (message) {
    error.textContent = message;
    return;
  }
 
  const users = getUsers();
  users.push({ name: name, email: email, phone: phone, password: pass, role: "administrateur" });
  saveUsers(users);
 
  e.target.reset();
  alert("Compte administrateur créé (simulation).");
  showScreen("login");
});
 
/* ===== Déconnexion ===== */
document.getElementById("logoutBtn").addEventListener("click", function () {
  showScreen("login");
});
