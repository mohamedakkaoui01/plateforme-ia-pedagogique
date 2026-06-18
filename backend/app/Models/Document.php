<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'titre',
        'chemin_pdf',
        'type_fichier',
        'utilisateur_id',
        'texte_extrait',
        'texte_ocr',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function summary()
    {
        return $this->hasOne(Summary::class);
    }

    public function quizzes()
    {
        return $this->hasMany(Quiz::class);
    }

    public function chatbotHistories()
    {
        return $this->hasMany(ChatbotHistory::class);
    }

    public function revisionSheets()
    {
        return $this->hasMany(RevisionSheet::class);
    }
}
