<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json(['message' => 'Plateforme IA Pedagogique API — Laravel 11']);
});
