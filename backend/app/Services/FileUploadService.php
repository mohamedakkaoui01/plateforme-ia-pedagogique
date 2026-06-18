<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class FileUploadService
{
    public static function uploadDocument(UploadedFile $file, int $userId): array
    {
        $ext = strtolower($file->getClientOriginalExtension());
        $filename = Str::uuid() . '.' . $ext;
        
        // Chemin relatif pour la base de données
        $relativePath = "documents/{$userId}/{$filename}";
        
        // Stocker avec le disk 'local' (storage/app/)
        $file->storeAs("documents/{$userId}", $filename, 'local');
        
        // Chemin absolu reel pour l'OCR
        $absolutePath = storage_path('app/' . $relativePath);

        return [
            'chemin' => $relativePath,
            'chemin_absolu' => $absolutePath,
            'nom_original' => $file->getClientOriginalName(),
        ];
    }
}