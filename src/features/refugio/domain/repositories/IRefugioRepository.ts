import { CreateRefugioDto, Refugio, UpdateRefugioDto } from '../entities/Refugio';

export interface IRefugioRepository {
    getAll(): Promise<Refugio[]>;
    getById(id: string): Promise<Refugio>;
    create(dto: CreateRefugioDto): Promise<Refugio>;
    update(id: string, dto: UpdateRefugioDto): Promise<Refugio>;
    delete(id: string): Promise<void>;
}