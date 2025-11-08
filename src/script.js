// ===========================
// GESTIONNAIRE DE TODO LIST
// ===========================
// Cette application gère une liste de tâches avec localStorage

// ===========================
// 1. DÉCLARATION DES VARIABLES
// ===========================

// Clé pour localStorage - utilisée pour sauvegarder/charger les tâches
const CLE_STOCKAGE = 'masTareas'; // Clé unique pour cette application

// Références aux éléments du DOM
const inputTache = document.getElementById('inputTache');
const boutonAjouter = document.getElementById('boutonAjouter');
const listeTaches = document.getElementById('listeTaches');
const messageErreur = document.getElementById('messageErreur');
const messageListe = document.getElementById('messageListe');
const boutonEffacerTerminees = document.getElementById('boutonEffacerTerminees');
const boutonEffacerTout = document.getElementById('boutonEffacerTout');
const totalTaches = document.getElementById('totalTaches');
const tachesTerminees = document.getElementById('tachesTerminees');
const tachesRestantes = document.getElementById('tachesRestantes');

// Tableau pour stocker les tâches en mémoire
let taches = [];

// ===========================
// 2. FONCTIONS UTILITAIRES
// ===========================

/**
 * Charge les tâches depuis localStorage
 * @returns {Array} - Tableau des tâches sauvegardées ou tableau vide
 */
function chargerTachesDepuisStockage() {
    const donneesStockees = localStorage.getItem(CLE_STOCKAGE);

    // Si aucune donnée n'existe, retourne un tableau vide
    if (!donneesStockees) {
        return [];
    }

    // Convertit le JSON stocké en objet JavaScript
    try {
        return JSON.parse(donneesStockees);
    } catch (erreur) {
        console.error('Erreur lors du chargement des tâches:', erreur);
        return [];
    }
}

/**
 * Sauvegarde les tâches dans localStorage
 * @param {Array} tachesAuSauvegarder - Tableau des tâches à sauvegarder
 */
function sauvegarderTachesAuStockage(tachesAuSauvegarder) {
    // Convertit le tableau JavaScript en JSON et le stocke
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(tachesAuSauvegarder));
}

/**
 * Génère un identifiant unique pour une tâche
 * @returns {string} - Identifiant unique basé sur la date et un nombre aléatoire
 */
function genererIdUnique() {
    return Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Valide le contenu d'une tâche
 * @param {string} contenuTache - Le texte de la tâche
 * @returns {boolean} - true si valide, false sinon
 */
function validerTache(contenuTache) {
    // Vérifie que la tâche n'est pas vide ou juste des espaces
    const contenuNettoye = contenuTache.trim();

    if (contenuNettoye.length === 0) {
        afficherErreur('⚠️ Veuillez entrer une tâche!');
        return false;
    }

    if (contenuNettoye.length > 100) {
        afficherErreur('⚠️ La tâche est trop longue (max 100 caractères)');
        return false;
    }

    return true;
}

/**
 * Affiche un message d'erreur à l'utilisateur
 * @param {string} message - Le message à afficher
 */
function afficherErreur(message) {
    messageErreur.textContent = message;

    // Efface le message après 3 secondes
    setTimeout(() => {
        messageErreur.textContent = '';
    }, 3000);
}

// ===========================
// 3. FONCTIONS PRINCIPALES
// ===========================

/**
 * Ajoute une nouvelle tâche
 * @param {string} contenuTache - Le texte de la tâche à ajouter
 */
function ajouterTache(contenuTache) {
    // Valide le contenu
    if (!validerTache(contenuTache)) {
        return;
    }

    // Crée un nouvel objet tâche
    const nouvelleTache = {
        id: genererIdUnique(),           // Identifiant unique
        contenu: contenuTache.trim(),    // Texte de la tâche
        terminee: false,                 // État initial: non terminée
        dateCreation: new Date().toISOString() // Date de création
    };

    // Ajoute la tâche au tableau
    taches.push(nouvelleTache);

    // Sauvegarde dans localStorage
    sauvegarderTachesAuStockage(taches);

    // Met à jour l'interface
    afficherTaches();

    // Vide l'input et la place le focus dedans
    inputTache.value = '';
    inputTache.focus();
    messageErreur.textContent = '';
}

/**
 * Bascule l'état d'une tâche (terminée/non terminée)
 * @param {string} idTache - L'id de la tâche à basculer
 */
function basculerTache(idTache) {
    // Cherche la tâche avec cet ID
    const tache = taches.find(t => t.id === idTache);

    if (tache) {
        // Inverse l'état de la tâche
        tache.terminee = !tache.terminee;

        // Sauvegarde les changements
        sauvegarderTachesAuStockage(taches);

        // Met à jour l'interface
        afficherTaches();
    }
}

/**
 * Supprime une tâche
 * @param {string} idTache - L'id de la tâche à supprimer
 */
function supprimerTache(idTache) {
    // Supprime la tâche du tableau
    taches = taches.filter(t => t.id !== idTache);

    // Sauvegarde les changements
    sauvegarderTachesAuStockage(taches);

    // Met à jour l'interface
    afficherTaches();
}

/**
 * Affiche toutes les tâches dans la liste du DOM
 */
function afficherTaches() {
    // Vide la liste actuelle
    listeTaches.innerHTML = '';

    // Cas 1: Aucune tâche
    if (taches.length === 0) {
        messageListe.style.display = 'block';
        mettreAJourStatistiques();
        return;
    }

    // Cas 2: Il y a des tâches - cache le message vide
    messageListe.style.display = 'none';

    // Parcourt chaque tâche et l'ajoute au DOM
    taches.forEach(tache => {
        // Crée un élément <li> pour la tâche
        const elementTache = document.createElement('li');
        elementTache.className = 'item-tache';
        elementTache.id = `tache-${tache.id}`;

        // Ajoute la classe 'terminee' si la tâche est terminée
        if (tache.terminee) {
            elementTache.classList.add('terminee');
        }

        // Crée le contenu HTML de la tâche
        elementTache.innerHTML = `
            <input
                type="checkbox"
                class="checkbox"
                ${tache.terminee ? 'checked' : ''}
                aria-label="Marquer comme terminée: ${tache.contenu}"
            >
            <label class="label-tache">${tache.contenu}</label>
            <button
                class="bouton-supprimer"
                aria-label="Supprimer: ${tache.contenu}"
                title="Supprimer"
            >
                ✕
            </button>
        `;

        // Ajoute les écouteurs d'événements
        const checkbox = elementTache.querySelector('.checkbox');
        const boutonSupprimer = elementTache.querySelector('.bouton-supprimer');

        checkbox.addEventListener('change', () => basculerTache(tache.id));
        boutonSupprimer.addEventListener('click', () => supprimerTache(tache.id));

        // Ajoute la tâche à la liste du DOM
        listeTaches.appendChild(elementTache);
    });

    // Met à jour les statistiques
    mettreAJourStatistiques();
}

/**
 * Met à jour les statistiques (total, terminées, restantes)
 */
function mettreAJourStatistiques() {
    // Calcule les statistiques
    const nombreTotal = taches.length;
    const nombreTerminees = taches.filter(t => t.terminee).length;
    const nombreRestantes = nombreTotal - nombreTerminees;

    // Affiche les statistiques
    totalTaches.textContent = nombreTotal;
    tachesTerminees.textContent = nombreTerminees;
    tachesRestantes.textContent = nombreRestantes;
}

/**
 * Supprime toutes les tâches terminées
 */
function effacerTachesTerminees() {
    // Filtre le tableau pour garder seulement les tâches non terminées
    taches = taches.filter(t => !t.terminee);

    // Sauvegarde les changements
    sauvegarderTachesAuStockage(taches);

    // Met à jour l'interface
    afficherTaches();
}

/**
 * Supprime toutes les tâches (avec une confirmation)
 */
function effacerToutesLesToaches() {
    // Demande une confirmation à l'utilisateur
    const confirmation = confirm('⚠️ Êtes-vous sûr? Cette action ne peut pas être annulée!');

    if (confirmation) {
        // Vide le tableau
        taches = [];

        // Sauvegarde les changements
        sauvegarderTachesAuStockage(taches);

        // Met à jour l'interface
        afficherTaches();
    }
}

// ===========================
// 4. GESTION DES ÉVÉNEMENTS
// ===========================

/**
 * Ajoute une tâche quand on clique sur le bouton
 */
boutonAjouter.addEventListener('click', () => {
    ajouterTache(inputTache.value);
});

/**
 * Ajoute une tâche quand on appuie sur Entrée dans l'input
 */
inputTache.addEventListener('keypress', (evenement) => {
    // Vérifie si la touche pressée est Entrée
    if (evenement.key === 'Enter') {
        ajouterTache(inputTache.value);
    }
});

/**
 * Efface les tâches terminées
 */
boutonEffacerTerminees.addEventListener('click', () => {
    if (taches.some(t => t.terminee)) {
        effacerTachesTerminees();
    } else {
        afficherErreur('✓ Aucune tâche terminée à supprimer!');
    }
});

/**
 * Efface toutes les tâches
 */
boutonEffacerTout.addEventListener('click', () => {
    if (taches.length > 0) {
        effacerToutesLesToaches();
    } else {
        afficherErreur('✓ Il n\'y a aucune tâche à supprimer!');
    }
});

// ===========================
// 5. INITIALISATION DE L'APP
// ===========================

/**
 * Fonction d'initialisation - s'exécute au démarrage
 */
function initialiserApp() {
    // Charge les tâches depuis localStorage
    taches = chargerTachesDepuisStockage();

    // Affiche les tâches
    afficherTaches();

    // Place le focus dans l'input
    inputTache.focus();

    // Message de bienvenue dans la console
    console.log('✅ Todo List initialisée avec succès!');
    console.log(`📝 ${taches.length} tâche(s) chargée(s) depuis localStorage`);
}

// Lance l'initialisation quand la page est complètement chargée
document.addEventListener('DOMContentLoaded', initialiserApp);
