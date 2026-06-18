<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Services\FileUploadService;
use App\Services\OCRService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class DocumentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        $docs = Document::where('utilisateur_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($docs);
    }

    public function store(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $validator = Validator::make($request->all(), [
            'titre' => 'required|string|max:255',
            'fichier' => 'required|file|mimes:pdf,png,jpg,jpeg|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $file = $request->file('fichier');
        $ext = strtolower($file->getClientOriginalExtension());
        $type = in_array($ext, ['png', 'jpg', 'jpeg']) ? 'image' : 'pdf';
        
        // Upload manuel pour debug
        $filename = \Illuminate\Support\Str::uuid() . '.' . $ext;
        $relativePath = "documents/{$user->id}/{$filename}";
        $absoluteDir = storage_path("app/documents/{$user->id}");
        $absolutePath = $absoluteDir . '/' . $filename;
        
        // Creer le dossier si inexistant
        if (!is_dir($absoluteDir)) {
            mkdir($absoluteDir, 0755, true);
        }
        
        // Deplacer le fichier temporaire vers le storage
        if (!move_uploaded_file($file->getPathname(), $absolutePath)) {
            Log::error('File upload failed', ['from' => $file->getPathname(), 'to' => $absolutePath]);
            return response()->json(['message' => 'Erreur lors de la sauvegarde du fichier'], 500);
        }
        
        Log::info('File uploaded', ['path' => $absolutePath, 'exists' => file_exists($absolutePath)]);

        // Extraction texte
        $texteExtrait = $type === 'image'
            ? OCRService::extractFromImage($absolutePath)
            : OCRService::extractFromPdf($absolutePath);

        $document = Document::create([
            'titre' => $request->titre,
            'chemin_pdf' => $relativePath,
            'type_fichier' => $type,
            'utilisateur_id' => $user->id,
            'texte_extrait' => $texteExtrait,
        ]);

        return response()->json([
            'message' => 'Document importe avec succes.',
            'document' => $document,
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $doc = Document::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();
        return response()->json($doc);
    }

    public function destroy(Request $request, int $id)
    {
        $user = $request->attributes->get('auth_user');
        $doc = Document::where('id', $id)->where('utilisateur_id', $user->id)->firstOrFail();

        // Chemin absolu pour suppression
        $absolutePath = storage_path('app/' . $doc->chemin_pdf);
        if (file_exists($absolutePath)) {
            unlink($absolutePath);
        }

        $doc->delete();
        return response()->json(['message' => 'Document supprime.']);
    }
}