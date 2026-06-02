import { supabase } from '@/src/shared/infrastructure/client';
import { CreatePetDto, Pet, UpdatePetDto } from '../../domain/entities/Pet';
import { IPetRepository } from '../../domain/repositories/IPetRepository';

export class SupabasePetRepository implements IPetRepository {

    async getAvailable(): Promise<Pet[]> {
        const { data, error } = await supabase
            .from('pets')
            .select('*')
            .eq('status', 'available')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return (data ?? []) as Pet[];
    }

    async getByRefugio(refugioId: string): Promise<Pet[]> {
        const { data, error } = await supabase
            .from('pets')
            .select('*')
            .eq('refugio_id', refugioId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return (data ?? []) as Pet[];
    }

    async getById(id: string): Promise<Pet> {
        const { data, error } = await supabase
            .from('pets')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Pet;
    }

    async create(dto: CreatePetDto): Promise<Pet> {
        const { data, error } = await supabase
            .from('pets')
            .insert({
                refugio_id:  dto.refugio_id,
                name:        dto.name,
                species:     dto.species,
                breed:       dto.breed,
                age:         dto.age,
                age_unit:    dto.age_unit,
                size:        dto.size,
                description: dto.description,
                personality: dto.personality,
                image_url:   dto.image_url,
                status:      dto.status,
            })
            .select()
            .single();

        if (error) throw error;
        return data as Pet;
    }

    async update(id: string, dto: UpdatePetDto): Promise<Pet> {
        const { data, error } = await supabase
            .from('pets')
            .update({
                name:        dto.name,
                species:     dto.species,
                breed:       dto.breed,
                age:         dto.age,
                age_unit:    dto.age_unit,
                size:        dto.size,
                description: dto.description,
                personality: dto.personality,
                image_url:   dto.image_url,
                status:      dto.status,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data as Pet;
    }

    async delete(id: string): Promise<void> {
        const { error } = await supabase.from('pets').delete().eq('id', id);
        if (error) throw error;
    }
}