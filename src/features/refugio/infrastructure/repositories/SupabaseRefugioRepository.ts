import { supabase } from '@/src/shared/infrastructure/client';
import { CreateRefugioDto, Refugio, UpdateRefugioDto } from '../../domain/entities/Refugio';
import { IRefugioRepository } from '../../domain/repositories/IRefugioRepository';

export class SupabaseRefugioRepository implements IRefugioRepository {

    async getAll(): Promise<Refugio[]> {
        const { data, error } = await supabase
            .from('refugios')
            .select('*');

        if (error) throw error;
        return data as Refugio[];
    }

    async getById(id: string): Promise<Refugio> {
        const { data, error } = await supabase
            .from('refugios')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Refugio;
    }
    async create(dto: CreateRefugioDto): Promise<Refugio> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No autenticado");

        const { data, error } = await supabase
            .from('refugios')
            .insert({
                id:              user.id,
                nombre:          dto.nombre,
                nit:             dto.nit,
                direccion:       dto.direccion,
                telefono:        dto.telefono,
                email:           dto.email,
                latitud:         dto.latitud,
                longitud:        dto.longitud,
                acepto_terminos: dto.acepto_terminos,
            })
            .select()
            .single();

        if (error) throw error;
        return data as Refugio;
    }

    async update(id: string, dto: UpdateRefugioDto): Promise<Refugio> {
        const { data, error } = await supabase
            .from('refugios')
            .update({
                nombre:          dto.nombre,
                nit:             dto.nit,
                direccion:       dto.direccion,
                telefono:        dto.telefono,
                email:           dto.email,
                latitud:         dto.latitud,
                longitud:        dto.longitud,
                acepto_terminos: dto.acepto_terminos,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as Refugio;
    }
    async delete(id: string): Promise<void> {
        const { error } = await supabase
            .from('refugios')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }
}