import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Plato } from '../models/plato';
import { Categoria } from '../models/categoria';

@Injectable({ providedIn: 'root' })
export class PlatoService {
    private http = inject(HttpClient);
    readonly url = 'http://localhost:5041/platos';   // nuestra API en .NET

    readonly categorias = signal<Categoria[]>([
        { id: 1, nombre: 'Sopas' },
        { id: 2, nombre: 'Platos fuertes' },
        { id: 3, nombre: 'Bebidas' }
    ]);

    readonly platos = signal<Plato[]>([]);
    readonly cargando = signal<boolean>(false);
    readonly error = signal<string>('');
    readonly seleccionado = signal<Plato | null>(null);

    // Obtener nombre legible de categoría según su ID
    obtenerNombreCategoria(categoriaId: number): string {
        const cat = this.categorias().find(c => Number(c.id) === Number(categoriaId));
        return cat ? cat.nombre : 'Sin categoría';
    }

    // GET /platos - Carga la lista completa en el signal platos
    cargar(): void {
        this.cargando.set(true);
        this.http.get<Plato[]>(this.url).subscribe({
            next: (datos) => {
                this.platos.set(datos ?? []);
                this.error.set('');
                this.cargando.set(false);
            },
            error: (err) => {
                console.error('Error al conectar con la API en', this.url, err);
                this.error.set(`No se pudo conectar con la API en ${this.url}. Asegúrate de que el backend .NET esté en ejecución.`);
                this.cargando.set(false);
            }
        });
    }

    // GET /platos como Observable
    listar(): Observable<Plato[]> {
        return this.http.get<Plato[]>(this.url);
    }

    // GET /platos/{id} - Obtener un plato específico
    obtener(id: number): Observable<Plato> {
        return this.http.get<Plato>(`${this.url}/${id}`);
    }

    // POST /platos - Crear un nuevo plato
    crear(plato: Omit<Plato, 'id'>): Observable<Plato> {
        return this.http.post<Plato>(this.url, plato).pipe(
            tap((nuevo) => {
                if (nuevo && nuevo.id) {
                    this.platos.update(lista => [...lista, nuevo]);
                } else {
                    this.cargar();
                }
            })
        );
    }

    // PUT /platos/{id} - Actualizar un plato existente
    actualizar(id: number, plato: Omit<Plato, 'id'> | Plato): Observable<Plato> {
        const payload = { ...plato, id };
        return this.http.put<Plato>(`${this.url}/${id}`, payload).pipe(
            tap((actualizado) => {
                const item = actualizado || (payload as Plato);
                this.platos.update(lista =>
                    lista.map(p => p.id === id ? { ...p, ...item } : p)
                );
            })
        );
    }

    // DELETE /platos/{id} - Eliminar un plato
    eliminar(id: number): Observable<void> {
        return this.http.delete<void>(`${this.url}/${id}`).pipe(
            tap(() => {
                this.platos.update(lista => lista.filter(p => p.id !== id));
            })
        );
    }

    // Datos locales de demostración (útil para pruebas cuando el backend no está iniciado)
    cargarDatosEjemplo(): void {
        const demo: Plato[] = [
            { id: 1, nombre: 'Encebollado Mixto', descripcion: 'Sopa tradicional de albacora con camarón, yuca, cebolla curtida y chifles.', precio: 5.50, categoriaId: 1 },
            { id: 2, nombre: 'Sancocho Criollo', descripcion: 'Caldo sustancioso con carne, plátano verde, choclo y yuca fresca.', precio: 4.75, categoriaId: 1 },
            { id: 3, nombre: 'Churrasco Ecuatoriano', descripcion: 'Carne asada a la plancha, arroz blanco, papas fritas, huevo y aguacate.', precio: 7.50, categoriaId: 2 },
            { id: 4, nombre: 'Seco de Pollo', descripcion: 'Pollo guisado en salsa de cerveza y achiote, servido con arroz amarillo.', precio: 6.00, categoriaId: 2 },
            { id: 5, nombre: 'Jugo Natural de Maracuyá', descripcion: 'Refrescante jugo preparado al momento con frutas selectas.', precio: 2.00, categoriaId: 3 },
            { id: 6, nombre: 'Limonada Imperial con Menta', descripcion: 'Limonada helada con hojas frescas de menta y hielo granizado.', precio: 2.25, categoriaId: 3 }
        ];
        this.platos.set(demo);
        this.error.set('');
    }
}
