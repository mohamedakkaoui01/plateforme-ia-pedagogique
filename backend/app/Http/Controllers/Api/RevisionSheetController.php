<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\RevisionSheet;
use App\Services\AIService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class RevisionSheetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        $sheets = RevisionSheet::where('utilisateur_id', $user->id)
            ->with('document')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($sheets);
    }

    public function store(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'document_id' => 'required|exists:documents,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $document = Document::where('id', $request->document_id)
            ->where('utilisateur_id', $user->id)
            ->firstOrFail();

        $texte = $document->texte_extrait ?? $document->titre;

        Log::info('Generating revision sheet', ['doc_id' => $document->id, 'text_length' => strlen($texte ?? '')]);

        try {
            $result = AIService::generateRevisionSheet($texte);
        } catch (\Exception $e) {
            Log::error('Revision sheet generation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Erreur lors de la generation de la fiche : ' . $e->getMessage()
            ], 500);
        }

        $sheet = RevisionSheet::create([
            'document_id' => $document->id,
            'utilisateur_id' => $user->id,
            'titre' => $result['titre'],
            'contenu' => $result['contenu'],
            'points_importants' => $result['points_importants'],
            'definitions' => $result['definitions'],
        ]);

        return response()->json([
            'message' => 'Fiche de revision generee.',
            'revision_sheet' => $sheet,
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $sheet = RevisionSheet::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        return response()->json($sheet);
    }

    public function destroy(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $sheet = RevisionSheet::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        $sheet->delete();
        return response()->json(['message' => 'Fiche supprimee.']);
    }
}