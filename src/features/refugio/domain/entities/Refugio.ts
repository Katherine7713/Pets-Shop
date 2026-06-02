export interface Refugio {
    id:              string;
    nombre:          string;
    nit?:            string;
    direccion?:      string;
    telefono?:       string;
    email:           string;
    latitud?:        number;
    longitud?:       number;
    acepto_terminos: boolean;
    created_at:      string;
}

export interface RefugioCardProps {
    refugio: Refugio;
    onPress?: () => void;
    onDelete?: (id: string) => void;
}

export type CreateRefugioDto = Omit<Refugio, 'id' | 'created_at'>;
export type UpdateRefugioDto = Partial<Omit<Refugio, 'id' | 'created_at'>>;