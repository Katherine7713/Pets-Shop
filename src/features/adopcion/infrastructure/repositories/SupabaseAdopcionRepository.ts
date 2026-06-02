import { supabase } from '@/src/shared/infrastructure/client';
import { Adopcion, CreateAdopcionDto, UpdateAdopcionDto } from '../../domain/entities/Adopcion';
import { Adoptante } from '../../domain/entities/Adoptante';
import { IAdopcionRepository } from '../../domain/repositories/IAdopcionRepository';

export class SupabaseAdopcionRepository implements IAdopcionRepository {

    async checkAdoptante(userId: string): Promise<boolean> {
        const { data } = await supabase
            .from('adoptantes')
            .select('id')
            .eq('id', userId)
            .single();
        return !!data;
    }

    async createAdoptante(dto: Adoptante): Promise<void> {
        const { error } = await supabase
            .from('adoptantes')
            .upsert(dto, { onConflict: 'id' });
        if (error) throw error;
    }

    async getMyAdopciones(): Promise<Adopcion[]> {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (!session?.user) {
            throw new Error('Usuario no autenticado');
        }

        const { data, error } = await supabase
            .from('adopciones')
            .select('*')
            .eq('applicant_id', session.user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as Adopcion[];
    }

    async getRefugioAdopciones(refugioId: string): Promise<Adopcion[]> {
        const { data, error } = await supabase
            .from('adopciones')
            .select(`
                *,
                adoptante:adoptantes ( id, nombre_completo, cedula, profesion, experiencia, telefono, hogar_descripcion, acepto_compromiso ),
                pet:pets ( name, species )
            `)
            .eq('refugio_id', refugioId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return (data ?? []) as Adopcion[];
    }

    async createAdopcion(dto: CreateAdopcionDto): Promise<Adopcion> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Usuario no autenticado');

        const { data, error } = await supabase
            .from('adopciones')
            .insert({ ...dto, applicant_id: user.id })
            .select()
            .single();

        if (error) throw error;
        return data as Adopcion;
    }

    async updateStatus(id: string, dto: UpdateAdopcionDto): Promise<Adopcion> {
        const { data, error } = await supabase
            .from('adopciones')
            .update({ status: dto.status, razon_rechazo: dto.razon_rechazo ?? null })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as Adopcion;
    }
}