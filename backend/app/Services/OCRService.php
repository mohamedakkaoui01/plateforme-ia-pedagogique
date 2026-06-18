<?php

namespace App\Services;

use thiagoalessio\TesseractOCR\TesseractOCR;
use Illuminate\Support\Facades\Log;

class OCRService
{
    public static function extractFromImage(string $imagePath): string
    {
        if (!str_starts_with($imagePath, '/')) {
            $imagePath = storage_path('app/' . $imagePath);
        }

        if (!file_exists($imagePath)) {
            return "[OCR ERREUR] Fichier introuvable : {$imagePath}";
        }

        try {
            $ocr = new TesseractOCR($imagePath);
            
            if (env('TESSERACT_CMD')) {
                $ocr->executable(env('TESSERACT_CMD'));
            }
            
            $ocr->lang('fra', 'eng');
            $result = $ocr->run();
            
            if (empty(trim($result))) {
                return "[OCR] Aucun texte detecte.";
            }
            
            return $result;
            
        } catch (\Exception $e) {
            Log::error('OCR failed', ['error' => $e->getMessage()]);
            return "[OCR ERREUR] " . $e->getMessage();
        }
    }

    public static function extractFromPdf(string $pdfPath): string
    {
        if (!str_starts_with($pdfPath, '/')) {
            $pdfPath = storage_path('app/' . $pdfPath);
        }

        if (!file_exists($pdfPath)) {
            return "[PDF ERREUR] Fichier introuvable : {$pdfPath}";
        }

        // Essayer pdftotext
        $tmpTextFile = tempnam(sys_get_temp_dir(), 'pdf') . '.txt';
        $output = [];
        $returnCode = 0;
        
        exec("pdftotext \"{$pdfPath}\" \"{$tmpTextFile}\" 2>&1", $output, $returnCode);
        
        if ($returnCode === 0 && file_exists($tmpTextFile)) {
            $text = file_get_contents($tmpTextFile);
            unlink($tmpTextFile);
            
            if (!empty(trim($text))) {
                return $text;
            }
        }
        
        if (file_exists($tmpTextFile)) {
            unlink($tmpTextFile);
        }

        return "[PDF IMAGE] Ce PDF est un scan.\\n"
            . "Avec Gemini, vous pouvez envoyer ce PDF directement a l'IA.\\n"
            . "Ou convertissez en PNG pour l'OCR.";
    }
}