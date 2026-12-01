
export interface InfoPlato {
    calorias: number;
    minutosPreparacion: number;
    picante: boolean;
}

export interface Plato {
    id: number;
    nombre: string;
    descripcion: string;
    precio: number;
    categoriaId: number;

    // Nuevos campos de la actividad
    ingredientes?: string[];
    info?: InfoPlato;
}
