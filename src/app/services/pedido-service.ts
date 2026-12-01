import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Plato } from '../models/plato';
import { Pedido, PedidoNuevo, Ticket } from '../models/pedido';

export interface LineaPedido {
    plato: Plato;
    cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class PedidoService {
    private http = inject(HttpClient);
    readonly url = 'http://localhost:5041/pedidos';

    // Mesa actualmente seleccionada (ej. por escaneo de QR)
    readonly mesaActual = signal<number | null>(null);
    readonly clienteActual = signal<string>('');
    readonly ultimoPedido = signal<Pedido | null>(null);

    // Líneas del pedido actual en el carrito
    private lineas = signal<LineaPedido[]>([]);

    readonly items = this.lineas.asReadonly();
    readonly cantidad = computed(() =>
        this.lineas().reduce((suma, l) => suma + l.cantidad, 0));
    readonly total = computed(() =>
        this.lineas().reduce((suma, l) => suma + l.plato.precio * l.cantidad, 0));
    readonly iva = computed(() =>
        Math.round(this.total() * 0.15 * 100) / 100);
    readonly totalConIva = computed(() =>
        Math.round((this.total() + this.iva()) * 100) / 100);

    // Subtotal del pedido (antes del IVA)
    readonly subtotal = computed(() => this.total());

    // Ticket completo con subtotal, IVA del 15 % y total
    readonly ticket = computed<Ticket>(() => ({
        mesa: this.mesaActual() ?? 1,
        fecha: new Date(),
        cliente: this.clienteActual().trim() || undefined,
        lineas: this.lineas().map(l => ({
            platoId: l.plato.id,
            nombre: l.plato.nombre,
            precio: l.plato.precio,
            cantidad: l.cantidad
        })),
        subtotal: this.subtotal(),
        iva: this.iva(),
        total: this.totalConIva()
    }));

    cantidadDe(plato: Plato): number {
        return this.lineas().find(l => l.plato.id === plato.id)?.cantidad ?? 0;
    }

    agregar(plato: Plato) {
        if (this.cantidadDe(plato) >= 10) return;   // regla: máximo 10 del mismo plato
        this.lineas.update(lista =>
            this.cantidadDe(plato) === 0
                ? [...lista, { plato, cantidad: 1 }]
                : lista.map(l => l.plato.id === plato.id ? { ...l, cantidad: l.cantidad + 1 } : l));
    }

    quitar(plato: Plato) {
        this.lineas.update(lista => lista
            .map(l => l.plato.id === plato.id ? { ...l, cantidad: l.cantidad - 1 } : l)
            .filter(l => l.cantidad > 0));
    }

    vaciar() {
        this.lineas.set([]);
    }

    // POST /pedidos - Envía el pedido al backend
    enviarPedido(numeroMesa?: number): Observable<Pedido> {
        const mesa = numeroMesa ?? this.mesaActual() ?? 1;
        this.mesaActual.set(mesa);

        const payload: PedidoNuevo = {
            mesa,
            lineas: this.lineas().map(l => ({
                platoId: l.plato.id,
                cantidad: l.cantidad
            }))
        };

        return this.http.post<Pedido>(this.url, payload).pipe(
            tap((pedidoCreado) => {
                this.ultimoPedido.set(pedidoCreado);
                this.vaciar();
            })
        );
    }

    // GET /pedidos - Lista los pedidos realizados
    listarPedidos(): Observable<Pedido[]> {
        return this.http.get<Pedido[]>(this.url);
    }

    // GET /pedidos/{id} - Obtiene un pedido por su Id
    obtenerPorId(id: number): Observable<Pedido> {
        return this.http.get<Pedido>(`${this.url}/${id}`);
    }

    // PATCH /pedidos/{id}/estado - Actualiza el estado de un pedido
    actualizarEstado(id: number, estado: string): Observable<void> {
        return this.http.patch<void>(`${this.url}/${id}/estado`, { nuevoEstado: estado });
    }
}
