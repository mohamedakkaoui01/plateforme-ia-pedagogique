<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RevisionSheet extends Model
{
    use HasFactory;

    protected $fillable = [
        'document_id',
        'utilisateur_id',
        'titre',
        'contenu',
        'points_importants',
        'definitions',
    ];

    protected function casts(): array
    {
        return [
            'points_importants' => 'array',
            'definitions' => 'array',
        ];
    }

    public function document()
    {
        return $this->belongsTo(Document::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
