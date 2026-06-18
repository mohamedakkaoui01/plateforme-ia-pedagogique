<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIService
{
    private static function apiKey(): string
    {
        return env('GEMINI_API_KEY', '');
    }

    private static function baseUrl(): string
    {
        return 'https://generativelanguage.googleapis.com/v1beta';
    }

    private static function model(): string
    {
        return 'gemini-2.5-flash';
    }

    private static function toGeminiFormat(array $messages): array
    {
        $contents = [];
        foreach ($messages as $m) {
            $role = $m['role'] === 'user' ? 'user' : 'model';
            $contents[] = [
                'role' => $role,
                'parts' => [['text' => $m['content']]]
            ];
        }
        return $contents;
    }

    private static function callApi(array $messages, float $temperature = 0.3): string
    {
        $key = self::apiKey();
        
        if (empty($key)) {
            throw new \Exception('GEMINI_API_KEY non configuree dans .env. Obtenez une cle sur https://aistudio.google.com/app/apikey');
        }

        $url = self::baseUrl() . '/models/' . self::model() . ':generateContent?key=' . $key;

        $response = Http::post($url, [
            'contents' => self::toGeminiFormat($messages),
            'generationConfig' => [
                'temperature' => $temperature,
                'maxOutputTokens' => 8192,
            ],
        ]);

        if ($response->failed()) {
            $errorBody = $response->json();
            Log::error('Gemini API error', ['status' => $response->status(), 'body' => $errorBody]);
            throw new \Exception('Gemini API error: ' . json_encode($errorBody));
        }

        $text = $response->json('candidates.0.content.parts.0.text');
        
        if (empty($text)) {
            throw new \Exception('Reponse Gemini vide');
        }

        return $text;
    }

    public static function generateSummary(string $text, string $format = 'court'): array
    {
        if (empty(trim($text))) {
            return [
                'resume' => '[Erreur] Document vide.',
                'points_cles' => [],
            ];
        }

        try {
            $prompt = "Resume ce cours en format {$format}. Liste 5 points cles.\\n\\nCOURS :\\n{$text}";
            
            $content = self::callApi([
                ['role' => 'system', 'content' => 'Assistant pedagogique expert.'],
                ['role' => 'user', 'content' => $prompt],
            ]);

            $points_cles = [];
            preg_match_all('/^\s*[-*•]\s*(.+)$/m', $content, $matches);
            if (!empty($matches[1])) {
                $points_cles = array_slice($matches[1], 0, 5);
            }

            return ['resume' => $content, 'points_cles' => $points_cles];
        } catch (\Exception $e) {
            Log::error('Summary failed', ['error' => $e->getMessage()]);
            return [
                'resume' => '[Erreur] ' . $e->getMessage(),
                'points_cles' => [],
            ];
        }
    }

    public static function generateQuiz(string $text, int $nbQuestions = 5): array
    {
        if (empty(trim($text))) {
            return self::fallbackQuestions($nbQuestions, 'Document vide');
        }

        try {
            $maxChars = min(strlen($text), 12000);
            $truncatedText = substr($text, 0, $maxChars);
            
            $prompt = "Genere EXACTEMENT {$nbQuestions} questions de comprehension.\\n\\n"
                . "REGLES :\\n"
                . "1. Reponds UNIQUEMENT avec un tableau JSON valide\\n"
                . "2. Pas de markdown ```json\\n"
                . "3. Chaque question : type (qcm/ouverte), question, options (tableau de 4 ou null), reponse_correcte, explication\\n\\n"
                . "FORMAT : [{\"type\":\"qcm\",\"question\":\"...\",\"options\":[\"A\",\"B\",\"C\",\"D\"],\"reponse_correcte\":\"A\",\"explication\":\"...\"}]\\n\\n"
                . "COURS :\\n{$truncatedText}";

            $content = self::callApi([
                ['role' => 'system', 'content' => 'Professeur universitaire. JSON brut uniquement, sans markdown.'],
                ['role' => 'user', 'content' => $prompt],
            ], 0.1);

            Log::info('Gemini raw quiz', ['content' => substr($content, 0, 800)]);

            $cleanContent = self::cleanJsonResponse($content);
            $parsed = json_decode($cleanContent, true);
            
            if (json_last_error() === JSON_ERROR_NONE && is_array($parsed) && count($parsed) > 0) {
                $validQuestions = [];
                foreach ($parsed as $q) {
                    if (isset($q['question']) && isset($q['type'])) {
                        $validQuestions[] = [
                            'question' => $q['question'],
                            'type' => $q['type'],
                            'options' => $q['options'] ?? ($q['type'] === 'qcm' ? ['A', 'B', 'C', 'D'] : null),
                            'reponse_correcte' => $q['reponse_correcte'] ?? 'A',
                            'explication' => $q['explication'] ?? 'Explication non fournie',
                        ];
                    }
                }
                
                if (count($validQuestions) > 0) {
                    return array_slice($validQuestions, 0, $nbQuestions);
                }
            }

            Log::warning('Quiz JSON invalid', ['cleaned' => $cleanContent]);
            return self::fallbackQuestions($nbQuestions, 'JSON invalide');
            
        } catch (\Exception $e) {
            Log::error('Quiz failed', ['error' => $e->getMessage()]);
            return self::fallbackQuestions($nbQuestions, $e->getMessage());
        }
    }

    public static function chatbotRag(string $question, ?string $documentContext = null): array
    {
        try {
            $messages = [
                ['role' => 'system', 'content' => 'Assistant pedagogique pour etudiants.'],
            ];

            if ($documentContext) {
                $messages[] = ['role' => 'system', 'content' => "Cours :\\n" . substr($documentContext, 0, 5000)];
            }

            $messages[] = ['role' => 'user', 'content' => $question];

            $content = self::callApi($messages, 0.5);

            return [
                'reponse' => $content,
                'contexte_utilise' => !empty($documentContext),
            ];
        } catch (\Exception $e) {
            Log::error('Chatbot failed', ['error' => $e->getMessage()]);
            return [
                'reponse' => '[Erreur] ' . $e->getMessage(),
                'contexte_utilise' => false,
            ];
        }
    }

    public static function generateRevisionSheet(string $text): array
    {
        if (empty(trim($text))) {
            return [
                'titre' => 'Erreur - Document vide',
                'contenu' => 'Document sans texte.',
                'points_importants' => [],
                'definitions' => [],
            ];
        }

        try {
            $maxChars = min(strlen($text), 12000);
            $truncatedText = substr($text, 0, $maxChars);
            
            $prompt = "Cree une fiche de revision.\\n\\n"
                . "JSON brut uniquement :\\n"
                . '{\"titre\":\"...\",\"contenu\":\"...\",\"points_importants\":[\"...\"],\"definitions\":[{\"terme\":\"...\",\"definition\":\"...\"}]}\\n\\n'
                . "COURS :\\n{$truncatedText}";

            $content = self::callApi([
                ['role' => 'system', 'content' => 'Assistant pedagogique. JSON brut.'],
                ['role' => 'user', 'content' => $prompt],
            ], 0.1);

            $cleanContent = self::cleanJsonResponse($content);
            $parsed = json_decode($cleanContent, true);
            
            if (json_last_error() === JSON_ERROR_NONE && is_array($parsed)) {
                return [
                    'titre' => $parsed['titre'] ?? 'Fiche de revision',
                    'contenu' => $parsed['contenu'] ?? $content,
                    'points_importants' => $parsed['points_importants'] ?? [],
                    'definitions' => $parsed['definitions'] ?? [],
                ];
            }

            return [
                'titre' => 'Fiche de revision',
                'contenu' => $content,
                'points_importants' => [],
                'definitions' => [],
            ];
            
        } catch (\Exception $e) {
            Log::error('Revision sheet failed', ['error' => $e->getMessage()]);
            return [
                'titre' => 'Erreur',
                'contenu' => $e->getMessage(),
                'points_importants' => [],
                'definitions' => [],
            ];
        }
    }

    private static function cleanJsonResponse(string $content): string
    {
        $content = trim($content);
        
        if (preg_match('/```(?:json)?\s*([\[\{].*?[\]\}])\s*```/s', $content, $matches)) {
            $content = $matches[1];
        }
        
        $content = str_replace(['```json', '```', '`'], '', $content);
        $content = preg_replace('/^(JSON\s*[:：]?\s*|Voici\s*[:：]?\s*|Here\s*is\s*[:：]?\s*)/i', '', $content);
        
        $start = min(
            strpos($content, '[') !== false ? strpos($content, '[') : PHP_INT_MAX,
            strpos($content, '{') !== false ? strpos($content, '{') : PHP_INT_MAX
        );
        
        $end = max(
            strrpos($content, ']') !== false ? strrpos($content, ']') : 0,
            strrpos($content, '}') !== false ? strrpos($content, '}') : 0
        );
        
        if ($start !== PHP_INT_MAX && $end > $start) {
            $content = substr($content, $start, $end - $start + 1);
        }
        
        return trim($content);
    }

    private static function fallbackQuestions(int $nb, string $context): array
    {
        $questions = [];
        for ($i = 1; $i <= $nb; $i++) {
            $questions[] = [
                'question' => "Question {$i} : Expliquez un concept cle du cours.",
                'type' => $i % 2 === 0 ? 'qcm' : 'ouverte',
                'options' => $i % 2 === 0 ? ['Reponse A', 'Reponse B', 'Reponse C', 'Reponse D'] : null,
                'reponse_correcte' => $i % 2 === 0 ? 'Reponse A' : 'Reponse detaillee attendue...',
                'explication' => 'Contexte : ' . substr($context, 0, 200),
            ];
        }
        return $questions;
    }
}