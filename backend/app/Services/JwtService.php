<?php

namespace App\Services;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use App\Models\User;

class JwtService
{
    public static function generateToken(User $user): string
    {
        $payload = [
            'iss' => env('APP_URL'),
            'iat' => time(),
            'exp' => time() + (int) env('JWT_TTL', 1440) * 60,
            'sub' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
        ];

        return JWT::encode($payload, env('JWT_SECRET'), env('JWT_ALGO', 'HS256'));
    }

    public static function decodeToken(string $token): object
    {
        return JWT::decode($token, new Key(env('JWT_SECRET'), env('JWT_ALGO', 'HS256')));
    }
}
