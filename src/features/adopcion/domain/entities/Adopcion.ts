export type AdopcionStatus = 'pendiente' | 'aceptado' | 'denegado';

export interface Adopcion {
    id: string;
    pet_id: string;
    applicant_id: string;
    refugio_id: string;
    status: AdopcionStatus;
    message?: string;
    razon_rechazo?: string;
    created_at: string;
    updated_at: string;
}

export interface CreateAdopcionDto {
    pet_id: string;
    refugio_id: string;
    message?: string;
}

export interface UpdateAdopcionDto {
    status: AdopcionStatus;
    razon_rechazo?: string;
}