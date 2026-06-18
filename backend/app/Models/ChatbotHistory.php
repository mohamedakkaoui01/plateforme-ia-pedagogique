<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChatbotHistory extends Model
{
    use HasFactory;

    protected $table = 'chatbot_history';

    protected $fillable = [
        'utilisateur_id',
        'document_id',
        'question',
        'reponse',
        'contexte_utilise',
    ];

    protected function casts(): array
    {
        return [
            'contexte_utilise' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function document()
    {
        return $this->belongsTo(Document::class);
    }
}
