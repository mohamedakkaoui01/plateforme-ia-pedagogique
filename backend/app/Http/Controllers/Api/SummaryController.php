<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Summary;
use App\Services\AIService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class SummaryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        $summaries = Summary::where('utilisateur_id', $user->id)
            ->with('document')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($summaries);
    }

    public function store(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'document_id' => 'required|exists:documents,id',
            'format' => 'in:court,detaille',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $document = Document::where('id', $request->document_id)
            ->where('utilisateur_id', $user->id)
            ->firstOrFail();

        $texte = $document->texte_extrait ?? $document->titre;
        $format = $request->format ?? 'court';

        Log::info('Generating summary', ['doc_id' => $document->id, 'text_length' => strlen($texte ?? ''), 'format' => $format]);

        try {
            $result = AIService::generateSummary($texte, $format);
        } catch (\Exception $e) {
            Log::error('Summary generation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Erreur lors de la generation du resume : ' . $e->getMessage()
            ], 500);
        }

        $summary = Summary::create([
            'document_id' => $document->id,
            'utilisateur_id' => $user->id,
            'contenu' => $result['resume'],
            'format' => $format,
            'points_cles' => $result['points_cles'],
        ]);

        return response()->json([
            'message' => 'Resume genere avec succes.',
            'summary' => $summary,
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $summary = Summary::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        return response()->json($summary);
    }

    public function destroy(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $summary = Summary::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        $summary->delete();
        return response()->json(['message' => 'Resume supprime.']);
    }
}