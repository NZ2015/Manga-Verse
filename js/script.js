
"use strict";

/* =========================================
   MANGAVERSE AI — TABLEAU DE BORD
   Authentification, projets et statistiques
========================================= */

const STORAGE_KEYS = {
  projects: "mangaverse_projects",
  characters: "mangaverse_characters",
  stories: "mangaverse_stories",
  worlds: "mangaverse_worlds",
  chapters: "mangaverse_chapters",
  panels: "mangaverse_panels"
};

const AUTH_KEYS = {
  access: "mangaverse_access_token",
  refresh: "mangaverse_refresh_token"
};

const API = {
  register: "/api/auth/register",
  login: "/api/auth/login",
  me: "/api/auth/me",
  logout: "/api/auth/logout"
};

let currentUser = null;
let authMode = "login";

/* ---------- OUTILS ---------- */

function getElement(id) {
  return document.getElementById(id);
}

function readStorage(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : [];
  } catch (error) {
    console.warn("Donnée locale illisible :", key);
    return [];
  }
}

function getArray(key) {
  const value = readStorage(key);
  return Array.isArray(value) ? value : [];
}

function saveToken(key, value) {
  if (value) {
    localStorage.setItem(key, value);
  }
}

function clearTokens() {
  localStorage.removeItem(AUTH_KEYS.access);
  localStorage.removeItem(AUTH_KEYS.refresh);
}

function showToast(message) {
  const toast = getElement("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

async function apiRequest(url, options = {}) {
  const token = localStorage.getItem(AUTH_KEYS.access);

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  let data = {};

  try {
    data = await response.json();
  } catch {
    throw new Error("Le serveur a renvoyé une réponse invalide.");
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message ||
      data.error ||
      `Erreur du serveur (${response.status}).`
    );
  }

  return data;
}

function extractUser(data) {
  return data.user ||
    data.data?.user ||
    data.account ||
    data.data ||
    null;
}

function extractAccessToken(data) {
  return data.accessToken ||
    data.access_token ||
    data.token ||
    data.data?.accessToken ||
    data.data?.access_token ||
    data.data?.token ||
    null;
}

function extractRefreshToken(data) {
  return data.refreshToken ||
    data.refresh_token ||
    data.data?.refreshToken ||
    data.data?.refresh_token ||
    null;
}

/* ---------- MODALE D'AUTHENTIFICATION ---------- */

function openAuthModal(mode = "login") {
  const modal = getElement("authModal");
  if (!modal) return;

  modal.hidden = false;
  setAuthMode(mode);

  const firstInput = mode === "register"
    ? getElement("registerUsername")
    : getElement("loginEmail");

  if (firstInput) firstInput.focus();
}

function closeAuthModal() {
  const modal = getElement("authModal");
  if (modal) modal.hidden = true;

  const message = getElement("authMessage");
  if (message) message.textContent = "";
}

function setAuthMode(mode) {
  authMode = mode;

  const registerForm = getElement("registerForm");
  const loginForm = getElement("loginForm");
  const title = getElement("authTitle");
  const description = getElement("authDescription");
  const switchText = getElement("authSwitchText");
  const switchButton = getElement("authSwitchBtn");
  const message = getElement("authMessage");

  if (!registerForm || !loginForm) return;

  registerForm.hidden = mode !== "register";
  loginForm.hidden = mode !== "login";

  if (message) message.textContent = "";

  if (mode === "register") {
    if (title) title.textContent = "Créer ton compte";
    if (description) {
      description.textContent =
        "Inscris-toi gratuitement pour commencer tes créations.";
    }
    if (switchText) switchText.textContent = "Tu as déjà un compte ?";
    if (switchButton) switchButton.textContent = "Se connecter";
  } else {
    if (title) title.textContent = "Bienvenue !";
    if (description) {
      description.textContent =
        "Connecte-toi pour retrouver tes créations.";
    }
    if (switchText) switchText.textContent = "Tu n'as pas encore de compte ?";
    if (switchButton) switchButton.textContent = "S'inscrire";
  }
}

function setAuthMessage(message, isError = false) {
  const element = getElement("authMessage");
  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#ff8e9b" : "#b9a0ff";
}

/* ---------- AFFICHAGE DU COMPTE ---------- */

function displayGuest() {
  currentUser = null;

  const username = getElement("sidebarUsername");
  const plan = getElement("sidebarPlan");
  const avatar = getElement("userAvatar");
  const topAvatar = getElement("topAvatar");
  const logoutButton = getElement("logoutBtn");
  const loginButton = getElement("openLoginBtn");
  const registerButton = getElement("openRegisterBtn");

  if (username) username.textContent = "Mon compte";
  if (plan) plan.textContent = "Accès gratuit";
  if (avatar) avatar.textContent = "U";
  if (topAvatar) topAvatar.textContent = "U";

  if (logoutButton) logoutButton.hidden = true;
  if (loginButton) loginButton.hidden = false;
  if (registerButton) registerButton.hidden = false;
}

function displayUser(user) {
  currentUser = user || {};

  const name =
    currentUser.username ||
    currentUser.name ||
    currentUser.displayName ||
    currentUser.email?.split("@")[0] ||
    "Utilisateur";

  const initial = name.trim().charAt(0).toUpperCase() || "U";

  const username = getElement("sidebarUsername");
  const plan = getElement("sidebarPlan");
  const avatar = getElement("userAvatar");
  const topAvatar = getElement("topAvatar");
  const logoutButton = getElement("logoutBtn");
  const loginButton = getElement("openLoginBtn");
  const registerButton = getElement("openRegisterBtn");

  if (username) username.textContent = name;
  if (plan) plan.textContent = "Accès gratuit";
  if (avatar) avatar.textContent = initial;
  if (topAvatar) topAvatar.textContent = initial;

  if (logoutButton) logoutButton.hidden = false;
  if (loginButton) loginButton.hidden = true;
  if (registerButton) registerButton.hidden = true;

  closeAuthModal();
}

/* ---------- INSCRIPTION ---------- */

async function handleRegister(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');

  const username = getElement("registerUsername")?.value.trim();
  const email = getElement("registerEmail")?.value.trim();
  const password = getElement("registerPassword")?.value;

  if (!username || !email || !password) {
    setAuthMessage("Remplis tous les champs.", true);
    return;
  }

  if (username.length < 3) {
    setAuthMessage("Le nom doit contenir au moins 3 caractères.", true);
    return;
  }

  if (password.length < 12) {
    setAuthMessage("Le mot de passe doit contenir au moins 12 caractères.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "Création du compte...";

  try {
    const data = await apiRequest(API.register, {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });

    const accessToken = extractAccessToken(data);
    const refreshToken = extractRefreshToken(data);
    const user = extractUser(data);

    if (accessToken) saveToken(AUTH_KEYS.access, accessToken);
    if (refreshToken) saveToken(AUTH_KEYS.refresh, refreshToken);

    if (accessToken && user) {
      displayUser(user);
      showToast("Ton compte a été créé avec succès !");
    } else {
      setAuthMode("login");
      setAuthMessage(
        data.message ||
        "Compte créé. Vérifie ton adresse e-mail si une confirmation est demandée, puis connecte-toi."
      );
    }
  } catch (error) {
    setAuthMessage(error.message || "Impossible de créer le compte.", true);
  } finally {
    button.disabled = false;
    button.textContent = "Créer mon compte";
  }
}

/* ---------- CONNEXION ---------- */

async function handleLogin(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');

  const email = getElement("loginEmail")?.value.trim();
  const password = getElement("loginPassword")?.value;

  if (!email || !password) {
    setAuthMessage("Entre ton adresse e-mail et ton mot de passe.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "Connexion...";

  try {
    const data = await apiRequest(API.login, {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    const accessToken = extractAccessToken(data);
    const refreshToken = extractRefreshToken(data);
    const user = extractUser(data);

    if (!accessToken) {
      throw new Error(
        data.message ||
        "Le serveur n'a pas fourni de jeton de connexion."
      );
    }

    saveToken(AUTH_KEYS.access, accessToken);
    if (refreshToken) saveToken(AUTH_KEYS.refresh, refreshToken);

    let account = user;

    if (!account) {
      const profile = await apiRequest(API.me, { method: "GET" });
      account = extractUser(profile) || profile;
    }

    displayUser(account);
    showToast("Connexion réussie !");
    updateDashboard();
  } catch (error) {
    clearTokens();
    setAuthMessage(error.message || "Connexion impossible.", true);
  } finally {
    button.disabled = false;
    button.textContent = "Se connecter";
  }
}

/* ---------- DÉCONNEXION ---------- */

async function handleLogout() {
  const token = localStorage.getItem(AUTH_KEYS.access);

  try {
    if (token) {
      await apiRequest(API.logout, { method: "POST" });
    }
  } catch (error) {
    console.warn("Déconnexion serveur :", error.message);
  } finally {
    clearTokens();
    displayGuest();
    showToast("Tu es déconnecté.");
  }
}

/* ---------- VÉRIFICATION DE SESSION ---------- */

async function checkAuthSession() {
  const token = localStorage.getItem(AUTH_KEYS.access);

  if (!token) {
    displayGuest();
    return;
  }

  try {
    const data = await apiRequest(API.me, { method: "GET" });
    const user = extractUser(data) || data;

    displayUser(user);
  } catch (error) {
    console.warn("Session non valide :", error.message);
    clearTokens();
    displayGuest();
  }
}

/* ---------- PROJETS ET STATISTIQUES ---------- */

function updateDashboard() {
  const projects = getArray(STORAGE_KEYS.projects);
  const characters = getArray(STORAGE_KEYS.characters);
  const stories = getArray(STORAGE_KEYS.stories);

  const projectCount = getElement("projectCount");
  const characterCount = getElement("characterCount");
  const storyCount = getElement("storyCount");

  if (projectCount) projectCount.textContent = projects.length;
  if (characterCount) characterCount.textContent = characters.length;
  if (storyCount) storyCount.textContent = stories.length;

  renderRecentProjects(projects);
}

function renderRecentProjects(projects) {
  const container = getElement("projectsContainer");
  if (!container) return;

  container.replaceChildren();

  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "empty-projects";

    const icon = document.createElement("div");
    icon.className = "empty-icon";
    icon.textContent = "✧";

    const title = document.createElement("h3");
    title.textContent = "Aucun projet pour le moment";

    const description = document.createElement("p");
    description.textContent = "Ton prochain grand univers commence ici.";

    const link = document.createElement("a");
    link.href = "studio.html";
    link.className = "secondary-button";
    link.textContent = "Créer mon premier projet";

    empty.append(icon, title, description, link);
    container.appendChild(empty);
    return;
  }

  const list = document.createElement("div");
  list.className = "project-list";

  projects.slice(-5).reverse().forEach(project => {
    const item = document.createElement("article");
    item.className = "project-item";

    const icon = document.createElement("div");
    icon.className = "project-item-icon";
    icon.textContent = "✦";

    const info = document.createElement("div");
    info.className = "project-item-info";

    const title = document.createElement("strong");
    title.textContent =
      project.title ||
      project.name ||
      project.projectName ||
      "Projet sans titre";

    const details = document.createElement("small");
    details.textContent = project.type
      ? `Format : ${formatProjectType(project.type)}`
      : "Projet MangaVerse AI";

    const link = document.createElement("a");
    link.className = "project-open";
    link.href = "studio.html";
    link.textContent = "Ouvrir →";
    link.setAttribute("aria-label", "Ouvrir ce projet dans le studio");

    info.append(title, details);
    item.append(icon, info, link);
    list.appendChild(item);
  });

  container.appendChild(list);
}

function formatProjectType(type) {
  const types = {
    manga: "Manga",
    book: "Livre",
    film: "Film",
    series: "Série"
  };

  return types[type] || type;
}

/* ---------- INITIALISATION ---------- */

function initializeDashboard() {
  getElement("openLoginBtn")?.addEventListener("click", () => {
    openAuthModal("login");
  });

  getElement("openRegisterBtn")?.addEventListener("click", () => {
    openAuthModal("register");
  });

  getElement("closeAuthBtn")?.addEventListener("click", closeAuthModal);

  getElement("authSwitchBtn")?.addEventListener("click", () => {
    setAuthMode(authMode === "login" ? "register" : "login");
  });

  getElement("authModal")?.addEventListener("click", event => {
    if (event.target === event.currentTarget) closeAuthModal();
  });

  getElement("registerForm")?.addEventListener("submit", handleRegister);
  getElement("loginForm")?.addEventListener("submit", handleLogin);
  getElement("logoutBtn")?.addEventListener("click", handleLogout);

  getElement("notificationsBtn")?.addEventListener("click", () => {
    showToast("Tu n'as pas encore de nouvelle notification.");
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAuthModal();
  });

  updateDashboard();
  checkAuthSession();
}

document.addEventListener("DOMContentLoaded", initializeDashboard);


