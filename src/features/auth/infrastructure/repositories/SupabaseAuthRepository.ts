import { supabase } from "@/src/shared/infrastructure/client";
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { User } from "../../domain/entities/User";
import { IAuthRepository } from "../../domain/repositories/IAuthRepository";

export class SupabaseAuthRepository implements IAuthRepository {

    async login(email: string, password: string): Promise<User> {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user || !data.session) throw error ?? new Error("Login fallido");

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("username, avatar_url, rol")
            .eq("id", data.user.id)
            .single();

        if (profileError) throw profileError;

        return {
            id:        data.user.id,
            email:     data.user.email!,
            username:  profile.username,
            avatarUrl: profile.avatar_url ?? undefined,
            rol:       profile.rol,
        };
    }

    async loginWithGoogle(): Promise<void> {
        const redirectUrl = makeRedirectUri({ scheme: "petsshop", path: "index" });
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: redirectUrl, queryParams: { prompt: "select_account" } },
        });

        if (error) throw error;
        if (!data.url) throw new Error("No se pudo obtener la URL de autorización");

        const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

        if (res.type === 'success') {
            const url = res.url;
            const hashPart = url.includes('#') ? url.split('#')[1] : url.split('?')[1];
            const params = Object.fromEntries(new URLSearchParams(hashPart));

            if (params?.access_token && params?.refresh_token) {
                const { error: sessionError } = await supabase.auth.setSession({
                    access_token: params.access_token,
                    refresh_token: params.refresh_token,
                });
                if (sessionError) throw sessionError;
            } else {
                throw new Error("No se recibieron tokens de Google");
            }
        }
    }

    async register(
        email: string,
        password: string,
        username: string,
        rol: 'cliente' | 'refugio',
        emailRedirectTo?: string,
    ): Promise<User> {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo,
                data: { username, rol },
            },
        });

        if (error) throw error;
        if (!data.user) throw new Error("No se pudo crear el usuario");

        return {
            id:       data.user.id,
            email:    data.user.email!,
            username,
            rol,
        };
    }

    async forgotPassword(email: string): Promise<void> {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${process.env.EXPO_PUBLIC_WEB_URL}/reset-password`,
        });
        if (error) throw error;
    }

    async logout(): Promise<void> {
        await supabase.auth.signOut();
    }

    async getCurrentUser(): Promise<User | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data: profile, error } = await supabase
            .from("profiles")
            .select("username, avatar_url, rol")
            .eq("id", user.id)
            .single();

        if (error || !profile) return null;

        return {
            id:        user.id,
            email:     user.email!,
            username:  profile.username,
            avatarUrl: profile.avatar_url ?? undefined,
            rol:       profile.rol,
        };
    }
}