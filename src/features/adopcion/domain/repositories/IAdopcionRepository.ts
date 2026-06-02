import { Adoptante } from '@/src/features/adopcion/domain/entities/Adoptante';
import { Adopcion, CreateAdopcionDto, UpdateAdopcionDto } from '../entities/Adopcion';

export interface IAdopcionRepository {
    checkAdoptante(userId: string): Promise<boolean>;
    createAdoptante(dto: Adoptante): Promise<void>;

    getMyAdopciones(): Promise<Adopcion[]>;
    getRefugioAdopciones(refugioId: string): Promise<Adopcion[]>;
    createAdopcion(dto: CreateAdopcionDto): Promise<Adopcion>;
    updateStatus(id: string, dto: UpdateAdopcionDto): Promise<Adopcion>;
}