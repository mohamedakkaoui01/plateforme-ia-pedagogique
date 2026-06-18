<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Quiz;
use App\Models\Summary;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function studentStats(Request $request)
    {
        $user = $request->attributes->get('auth_user');

        $stats = [
            'total_documents' => Document::where('utilisateur_id', $user->id)->count(),
            'total_summaries' => Summary::where('utilisateur_id', $user->id)->count(),
            'total_quizzes' => Quiz::where('utilisateur_id', $user->id)->count(),
            'quizzes_completed' => Quiz::where('utilisateur_id', $user->id)->where('termine', true)->count(),
            'average_score' => Quiz::where('utilisateur_id', $user->id)->where('termine', true)->avg('score') ?? 0,
            'recent_documents' => Document::where('utilisateur_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get(),
        ];

        return response()->json($stats);
    }
}
