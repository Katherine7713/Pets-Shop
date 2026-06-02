import { CreatePetDto, Pet, UpdatePetDto } from '../entities/Pet';

export interface IPetRepository {
    getAvailable(): Promise<Pet[]>;
    getByRefugio(refugioId: string): Promise<Pet[]>;
    getById(id: string): Promise<Pet>;
    create(dto: CreatePetDto): Promise<Pet>;
    update(id: string, dto: UpdatePetDto): Promise<Pet>;
    delete(id: string): Promise<void>;
}