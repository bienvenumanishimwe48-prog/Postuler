// Remplacez cette URL par votre lien d'application Web Google Apps Script
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycby6J7YejSrifD7LWPvXdtgiiKqEgmo2sFaxRFnKFhDqg34MRWnsRPuVRqeWUff9X-30/exec';

const countrySelect = document.getElementById('country');
const universitySelect = document.getElementById('university');
const loadingCountry = document.getElementById('loadingCountry');
const loadingUniv = document.getElementById('loadingUniv');

// Variable globale pour stocker le fichier complet des universités du monde
let allUniversitiesData = [];

// API CDN open-source autorisée en local comme en serveur
const UNIVERSITIES_CDN_API = 'https://cdn.jsdelivr.net/gh/Hipo/university-domains-list@master/world_universities_and_domains.json';

// 1. Charger la base de données au démarrage de la page
window.addEventListener('DOMContentLoaded', () => {
  fetch(UNIVERSITIES_CDN_API)
    .then(response => {
      if (!response.ok) throw new Error('Erreur de téléchargement API');
      return response.json();
    })
    .then(data => {
      allUniversitiesData = data;
      loadingCountry.style.display = 'none';

      // Récupérer la liste unique de tous les pays présents dans l'API
      const countriesSet = new Set(data.map(item => item.country));
      const countriesList = Array.from(countriesSet).sort((a, b) => a.localeCompare(b));

      countrySelect.innerHTML = '<option value="">-- Sélectionnez un pays --</option>';

      countriesList.forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        countrySelect.appendChild(option);
      });

      countrySelect.disabled = false;
    })
    .catch(error => {
      console.error(error);
      loadingCountry.textContent = "Erreur de connexion à l'API. Vérifiez votre connexion Internet.";
      loadingCountry.style.color = "#e74c3c";
    });
});

// 2. Filtrer les universités selon le pays sélectionné
countrySelect.addEventListener('change', function() {
  const selectedCountry = this.value;

  universitySelect.innerHTML = '<option value="">-- Sélectionnez une université --</option>';

  if (!selectedCountry) {
    universitySelect.disabled = true;
    return;
  }

  loadingUniv.style.display = 'block';
  loadingUniv.textContent = "Filtrage des universités...";

  // Filtrer les universités correspondant au pays sélectionné
  const filteredUniversities = allUniversitiesData
    .filter(item => item.country === selectedCountry)
    .sort((a, b) => a.name.localeCompare(b.name));

  loadingUniv.style.display = 'none';

  if (filteredUniversities.length === 0) {
    universitySelect.innerHTML = '<option value="">Aucune université trouvée</option>';
    universitySelect.disabled = false;
    return;
  }

  filteredUniversities.forEach(univ => {
    const option = document.createElement('option');
    option.value = univ.name;
    option.textContent = univ.name;
    universitySelect.appendChild(option);
  });

  universitySelect.disabled = false;
});

// 3. Traitement du formulaire et envoi vers Google Sheets
document.getElementById('applicationForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const formData = {
    fullname: document.getElementById('fullname').value,
    email: document.getElementById('email').value,
    country: document.getElementById('country').value,
    university: document.getElementById('university').value,
    program: document.getElementById('program').value
  };

  const btnSubmit = document.querySelector('.btn-submit');
  btnSubmit.disabled = true;
  btnSubmit.textContent = "Envoi en cours...";

  fetch(GOOGLE_SHEET_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(formData)
  })
  .then(() => {
    alert(`Candidature envoyée et enregistrée sur Google Sheets !\n\nNom: ${formData.fullname}\nPays: ${formData.country}\nUniversité: ${formData.university}\nProgramme: ${formData.program}`);
    
    // Réinitialisation du formulaire
    document.getElementById('applicationForm').reset();
    universitySelect.disabled = true;
    universitySelect.innerHTML = '<option value="">-- Choisissez d\'abord un pays --</option>';
    btnSubmit.disabled = false;
    btnSubmit.textContent = "Soumettre la candidature";
  })
  .catch(error => {
    console.error('Erreur:', error);
    alert("Erreur lors de l'enregistrement de la candidature.");
    btnSubmit.disabled = false;
    btnSubmit.textContent = "Soumettre la candidature";
  });
});