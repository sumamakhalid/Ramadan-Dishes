<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Files of the "public" disk when it uses the "database" driver, for hosts
 * whose own disk is wiped on every restart.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stored_files', function (Blueprint $table) {
            $table->string('path')->primary();
            $table->binary('contents');
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('size');
            $table->unsignedBigInteger('last_modified');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stored_files');
    }
};
