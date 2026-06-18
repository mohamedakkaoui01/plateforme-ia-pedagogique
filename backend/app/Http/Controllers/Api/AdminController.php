<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChatbotHistory;
use App\Models\Document;
use App\Models\Quiz;
use App\Models\Summary;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    private function checkAdmin(Request $request)
    {
        $user = $request->attributes->get('auth_user');
        if (!$user->isAdmin()) {
            abort(403, 'Acces reserve aux administrateurs.');
        }
        return $user;
    }

    public function stats(Request $request)
    {
        $this->checkAdmin($request);

        return response()->json([
            'total_users' => User::count(),
            'total_documents' => Document::count(),
            'total_summaries' => Summary::count(),
            'total_quizzes' => Quiz::count(),
            'total_chatbot_interactions' => ChatbotHistory::count(),
            'users_by_role' => [
                'etudiant' => User::where('role', 'etudiant')->count(),
                'admin' => User::where('role', 'admin')->count(),
            ],
            'recent_users' => User::orderBy('created_at', 'desc')->limit(10)->get(),
        ]);
    }

    public function users(Request $request)
    {
        $this->checkAdmin($request);
        return response()->json(User::orderBy('created_at', 'desc')->paginate(20));
    }

    public function deleteUser(Request $request, int $id)
    {
        $this->checkAdmin($request);
        $user = User::findOrFail($id);
        if ($user->isAdmin()) {
            return response()->json(['message' => 'Impossible de supprimer un admin.'], 403);
        }
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprime.']);
    }
}
