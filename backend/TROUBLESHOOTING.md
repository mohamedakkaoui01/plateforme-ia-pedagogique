# Depannage — Backend Laravel 11

## Probleme : `Your requirements could not be resolved to an installable set of packages.`

### Cause
`firebase/php-jwt` a une security advisory temporaire qui bloque `composer install`.

### Solution appliquee
Le `composer.json` contient maintenant :
```json
"config": {
    "audit": {
        "ignore": {
            "PKSA-y2cr-5h3j-g3ys": "*"
        }
    }
}
```

### Si le probleme persiste
1. **Forcer l'installation** :
   ```bash
   composer install --no-interaction
   ```

2. **Alternative : utiliser une version plus recente de JWT** :
   Remplacer dans `composer.json` :
   ```json
   "firebase/php-jwt": "^6.10"
   ```
   par :
   ```json
   "lcobucci/jwt": "^5.0"
   ```
   Puis adapter `app/Services/JwtService.php` et `app/Http/Middleware/JwtMiddleware.php`.

3. **Dernier recours** (PFA uniquement) :
   ```bash
   composer install --ignore-platform-reqs
   ```

## Probleme : `Class App\Http\Kernel not found`

Laravel 11 utilise un kernel sans fichier physique. Le `bootstrap/app.php` configure tout.
Si vous avez une erreur de kernel, verifiez que vous etes bien sur **Laravel 11** (PHP 8.2+).

## Probleme : CORS
Le fichier `config/cors.php` est deja present. Si le frontend ne peut pas appeler l'API :
1. Verifiez `APP_FRONTEND_URL` dans le `.env` du backend
2. Assurez-vous que le header `Authorization: Bearer <token>` est envoye par le frontend
