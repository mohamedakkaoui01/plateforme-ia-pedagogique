<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\User;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $authHeader = $request->header('Authorization');

        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            return response()->json(['message' => 'Token manquant.'], 401);
        }

        $token = str_replace('Bearer ', '', $authHeader);

        try {
            $decoded = JWT::decode($token, new Key(env('JWT_SECRET'), env('JWT_ALGO', 'HS256')));
            $user = User::find($decoded->sub);

            if (!$user) {
                return response()->json(['message' => 'Utilisateur introuvable.'], 401);
            }

            // Injection de l'utilisateur dans la requete
            $request->setUserResolver(function () use ($user) {
                return $user;
            });

            $request->attributes->set('auth_user', $user);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Token invalide : ' . $e->getMessage()], 401);
        }

        return $next($request);
    }
}
