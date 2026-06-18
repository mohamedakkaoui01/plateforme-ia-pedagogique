<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizQuestion;
use App\Services\AIService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class QuizController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        $quizzes = Quiz::where('utilisateur_id', $user->id)
            ->with('document')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($quizzes);
    }

    public function store(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'document_id' => 'required|exists:documents,id',
            'titre' => 'sometimes|string|max:255',
            'nb_questions' => 'integer|min:1|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $document = Document::where('id', $request->document_id)
            ->where('utilisateur_id', $user->id)
            ->firstOrFail();

        $texte = $document->texte_extrait ?? $document->titre;
        $nb = $request->nb_questions ?? 5;

        Log::info('Generating quiz', ['doc_id' => $document->id, 'text_length' => strlen($texte ?? ''), 'nb' => $nb]);

        try {
            $questionsData = AIService::generateQuiz($texte, $nb);
            Log::info('Quiz generated', ['questions_count' => count($questionsData)]);
        } catch (\Exception $e) {
            Log::error('Quiz generation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Erreur lors de la generation du quiz : ' . $e->getMessage()
            ], 500);
        }

        $quiz = Quiz::create([
            'titre' => $request->titre ?? 'Quiz sur ' . $document->titre,
            'document_id' => $document->id,
            'utilisateur_id' => $user->id,
            'total_questions' => count($questionsData),
        ]);

        foreach ($questionsData as $q) {
            QuizQuestion::create([
                'quiz_id' => $quiz->id,
                'question' => $q['question'] ?? 'Question sans titre',
                'type' => $q['type'] ?? 'qcm',
                'options' => $q['options'] ?? null,
                'reponse_correcte' => $q['reponse_correcte'] ?? null,
                'explication' => $q['explication'] ?? null,
            ]);
        }

        return response()->json([
            'message' => 'Quiz genere avec succes.',
            'quiz' => $quiz->load('questions'),
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $quiz = Quiz::where('id', $id)->where('utilisateur_id', $user->id)->with('questions')->firstOrFail();
        return response()->json($quiz);
    }

    public function submit(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $quiz = Quiz::where('id', $id)->where('utilisateur_id', $user->id)->with('questions')->firstOrFail();

        $validator = Validator::make($request->all(), [
            'reponses' => 'required|array',
            'reponses.*.question_id' => 'required|exists:quiz_questions,id',
            'reponses.*.reponse' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $scoreTotal = 0;
        $results = [];

        foreach ($request->reponses as $rep) {
            $question = $quiz->questions->firstWhere('id', $rep['question_id']);
            if (!$question) continue;

            $isCorrect = false;
            if ($question->type === 'qcm') {
                $isCorrect = strtolower(trim($rep['reponse'])) === strtolower(trim($question->reponse_correcte));
            } else {
                $isCorrect = true;
            }

            $points = $isCorrect ? 1 : 0;
            $scoreTotal += $points;

            QuizAnswer::create([
                'quiz_id' => $quiz->id,
                'question_id' => $question->id,
                'utilisateur_id' => $user->id,
                'reponse' => $rep['reponse'],
                'est_correcte' => $isCorrect,
                'score' => $points,
            ]);

            $results[] = [
                'question_id' => $question->id,
                'est_correcte' => $isCorrect,
                'explication' => $question->explication,
            ];
        }

        $quiz->update([
            'score' => $scoreTotal,
            'termine' => true,
        ]);

        return response()->json([
            'message' => 'Quiz soumis.',
            'score' => $scoreTotal,
            'total' => $quiz->total_questions,
            'results' => $results,
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $quiz = Quiz::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        $quiz->delete();
        return response()->json(['message' => 'Quiz supprime.']);
    }
}