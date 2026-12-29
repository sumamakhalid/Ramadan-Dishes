<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dishes', function (Blueprint $table) {
            // A dish can be for both meals.
            $table->boolean('is_sehri')->default(false)->index();
            $table->boolean('is_iftar')->default(false)->index();
            $table->string('iftar_type', 10)->nullable()->comment('snack, main, drink or sweet');
            $table->string('source_name')->nullable();
            $table->string('source_url', 500)->nullable();
            // Checked by a person. Separate from is_published, because AI dishes publish themselves.
            $table->boolean('is_approved')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('dishes', function (Blueprint $table) {
            $table->dropIndex(['is_sehri']);
            $table->dropIndex(['is_iftar']);
            $table->dropIndex(['is_approved']);
        });
        Schema::table('dishes', fn (Blueprint $table) => $table->dropColumn([
            'is_sehri', 'is_iftar', 'iftar_type', 'source_name', 'source_url', 'is_approved',
        ]));
    }
};
