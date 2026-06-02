export interface Pet {
    id:           string;
    refugio_id:   string;
    name:         string;  
    species:      string;
    breed?:       string;
    age?:         number;
    age_unit:     'años';
    size?:        'P' | 'M' | 'G';
    description?: string;
    personality:  'Sociable'|'Activo'|'Protector';
    image_url?:   string;
    status:       'available' | 'adopted' | 'pending';
    created_at:   string;
}

export interface PetCardProps {
    item: Pet;
    onDelete?: (id: string) => void;
}

export type CreatePetDto = Omit<Pet, 'id' | 'created_at'>;
export type UpdatePetDto = Partial<Omit<Pet, 'id' | 'created_at' | 'refugio_id'>>;