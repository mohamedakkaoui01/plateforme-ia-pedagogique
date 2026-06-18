# Backend — Laravel 11 API

## Installation

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Configurer MySQL dans `.env` :
```
DB_DATABASE=plateforme_ia
DB_USERNAME=root
DB_PASSWORD=
```

### 1. Configurer GROQ (IA gratuite)

1. Creez un compte sur [console.groq.com](https://console.groq.com)
2. Generez une **API Key** gratuite
3. Collez-la dans `.env` :
   ```env
   GROQ_API_KEY=gsk_votre_cle_ici
   ```

> Modele utilise : `llama3-8b-8192` (rapide, gratuit, puissant)

### 2. Installer Tesseract OCR (extraction texte images)

**Ubuntu / Debian :**
```bash
sudo apt update
sudo apt install tesseract-ocr tesseract-ocr-fra tesseract-ocr-eng
```

**Windows :**
- Telecharger : https://github.com/UB-Mannheim/tesseract/wiki
- Installer et noter le chemin (ex: `C:\Program Files\Tesseract-OCR\tesseract.exe`)
- Ajoutez-le au PATH ou configurez-le dans `.env` :
  ```env
  TESSERACT_CMD="C:\Program Files\Tesseract-OCR\tesseract.exe"
  ```

**macOS :**
```bash
brew install tesseract
```

### 3. Lancer le projet

```bash
php artisan migrate
php artisan db:seed   # Cree admin@example.com / etudiant@example.com (password)
php artisan serve --host=0.0.0.0 --port=8000
```

## Architecture

- **JWT Auth** : `firebase/php-jwt` pour les tokens sans session
- **API REST** : toutes les routes dans `routes/api.php`
- **IA** : Groq API (compatible OpenAI, 100% gratuit avec limites)
- **OCR** : Tesseract OCR local (100% gratuit, offline)

## Endpoints principaux

| Methode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/register | Inscription |
| POST | /api/login | Connexion |
| GET | /api/me | Profil |
| GET | /api/documents | Liste documents |
| POST | /api/documents | Upload document |
| GET | /api/summaries | Liste resumes |
| POST | /api/summaries | Generer resume |
| GET | /api/quizzes | Liste quiz |
| POST | /api/quizzes | Generer quiz |
| POST | /api/quizzes/{id}/submit | Soumettre reponses |
| POST | /api/chatbot/ask | Poser question IA |
| GET | /api/dashboard/student | Stats etudiant |
| GET | /api/admin/stats | Stats admin |
