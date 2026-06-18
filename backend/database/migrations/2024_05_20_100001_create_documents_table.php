<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('titre');
            $table->string('chemin_pdf');
            $table->enum('type_fichier', ['pdf', 'image'])->default('pdf');
            $table->foreignId('utilisateur_id')->constrained('users')->onDelete('cascade');
            $table->longText('texte_extrait')->nullable();
            $table->longText('texte_ocr')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
