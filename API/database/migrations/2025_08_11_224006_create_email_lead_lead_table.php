<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('email_lead_lead', function (Blueprint $table) {
            $table->id();
            $table->foreignId('email_lead_id')->constrained('email_lead')->onDelete('cascade');
            $table->foreignId('lead_id')->constrained()->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_lead_lead');
    }
};
