import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Mesa } from '../models/mesa';

@Injectable({ providedIn: 'root' })
export class MesaService {
    private http = inject(HttpClient);
    readonly url = 'http://localhost:5041/mesas';

    readonly mesas = signal<Mesa[]>([]);
    readonly cargando = signal<boolean>(false);
    readonly error = signal<string>('');

    // Carga la lista de mesas desde la API
    cargar(): void {
        this.cargando.set(true);
        this.http.get<Mesa[]>(this.url).subscribe({
            next: (datos) => {
                this.mesas.set(datos ?? []);
                this.error.set('');
                this.cargando.set(false);
            },
            error: (err) => {
                console.warn('Error al conectar con la API de mesas en', this.url, err);
                this.error.set(`No se pudo conectar con la API de mesas en ${this.url}.`);
                this.cargando.set(false);
                if (this.mesas().length === 0) {
                    this.cargarDatosEjemplo();
                }
            }
        });
    }

    // Listar mesas como Observable
    listar(): Observable<Mesa[]> {
        return this.http.get<Mesa[]>(this.url);
    }

    // Obtener mesa por Id
    obtener(id: number): Observable<Mesa> {
        return this.http.get<Mesa>(`${this.url}/${id}`);
    }

    // Crear una nueva mesa (POST /mesas)
    crear(mesa: Omit<Mesa, 'id'>): Observable<Mesa> {
        return this.http.post<Mesa>(this.url, mesa).pipe(
            tap((nueva) => {
                if (nueva && nueva.id) {
                    this.mesas.update(lista => [...lista, nueva]);
                } else {
                    this.cargar();
                }
            })
        );
    }

    // Eliminar una mesa (DELETE /mesas/{id})
    eliminar(id: number): Observable<void> {
        return this.http.delete<void>(`${this.url}/${id}`).pipe(
            tap(() => {
                this.mesas.update(lista => lista.filter(m => m.id !== id));
            })
        );
    }

    // URL para obtener la imagen PNG del código QR de la mesa por ID
    obtenerUrlQr(mesaId: number): string {
        return `${this.url}/${mesaId}/qr`;
    }

    // URL para obtener la imagen PNG del código QR de la mesa por Número
    obtenerUrlQrPorNumero(numero: number): string {
        return `${this.url}/numero/${numero}/qr`;
    }

    // Datos iniciales de demostración en caso de que el backend esté desconectado
    cargarDatosEjemplo(): void {
        const demo: Mesa[] = [
            { id: 1, numero: 1, capacidad: 4 },
            { id: 2, numero: 2, capacidad: 2 },
            { id: 3, numero: 3, capacidad: 4 },
            { id: 4, numero: 4, capacidad: 6 },
            { id: 5, numero: 5, capacidad: 2 },
            { id: 6, numero: 6, capacidad: 8 }
        ];
        this.mesas.set(demo);
    }
}
