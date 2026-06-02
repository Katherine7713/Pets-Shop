export interface Adoptante {
    id: string;
    nombre_completo: string;
    cedula: string;
    profesion?: string;
    experiencia?: 'primera' | 'anterior' | 'actuales';
    telefono: string;
    hogar_descripcion?: string;
    acepto_compromiso: boolean;
}