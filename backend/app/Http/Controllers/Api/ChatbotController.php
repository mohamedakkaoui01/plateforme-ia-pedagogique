<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChatbotHistory;
use App\Models\Document;
use App\Services\AIService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class ChatbotController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        $history = ChatbotHistory::where('utilisateur_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($history);
    }

    public function ask(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'question' => 'required|string|max:2000',
            'document_id' => 'sometimes|exists:documents,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $context = null;
        if ($request->has('document_id')) {
            $doc = Document::where('id', $request->document_id)
                ->where('utilisateur_id', $user->id)
                ->first();
            $context = $doc?->texte_extrait;
        }

        Log::info('Chatbot ask', ['question' => substr($request->question, 0, 50), 'has_context' => !empty($context)]);

        try {
            $result = AIService::chatbotRag($request->question, $context);
        } catch (\Exception $e) {
            Log::error('Chatbot failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Erreur IA : ' . $e->getMessage()
            ], 500);
        }

        $history = ChatbotHistory::create([
            'utilisateur_id' => $user->id,
            'document_id' => $request->document_id,
            'question' => $request->question,
            'reponse' => $result['reponse'],
            'contexte_utilise' => $result['contexte_utilise'],
        ]);

        return response()->json([
            'message' => 'Reponse generee.',
            'history' => $history,
        ]);
    }
}