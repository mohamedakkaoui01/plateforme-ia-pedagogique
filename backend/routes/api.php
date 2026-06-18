<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\SummaryController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\ChatbotController;
use App\Http\Controllers\Api\RevisionSheetController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminController;

/*
|--------------------------------------------------------------------------
| API Routes — Plateforme IA Pedagogique
|--------------------------------------------------------------------------
*/

// Auth publique
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes protegees (JWT)
Route::middleware('jwt.auth')->group(function () {

    // Profil
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Documents
    Route::apiResource('documents', DocumentController::class);

    // Resumes
    Route::apiResource('summaries', SummaryController::class);

    // Quiz
    Route::apiResource('quizzes', QuizController::class);
    Route::post('/quizzes/{id}/submit', [QuizController::class, 'submit']);

    // Chatbot
    Route::get('/chatbot/history', [ChatbotController::class, 'index']);
    Route::post('/chatbot/ask', [ChatbotController::class, 'ask']);

    // Fiches de revision
    Route::apiResource('revision-sheets', RevisionSheetController::class);

    // Tableau de bord etudiant
    Route::get('/dashboard/student', [DashboardController::class, 'studentStats']);

    // Administration
    Route::get('/admin/stats', [AdminController::class, 'stats']);
    Route::get('/admin/users', [AdminController::class, 'users']);
    Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);
});
