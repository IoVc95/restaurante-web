import { Component, inject, signal, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PedidoService } from '../../services/pedido-service';
import { Pedido } from '../../models/pedido';

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css'
})
export class Pedidos implements OnInit {
  pedidoService = inject(PedidoService);

  pedidos = signal<Pedido[]>([]);
  cargando = signal(true);
  error = signal('');
  actualizandoId = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.pedidoService.listarPedidos().subscribe({
      next: (datos) => {
        this.pedidos.set(datos ?? []);
        this.error.set('');
        this.cargando.set(false);
      },
      error: (err) => {
        console.warn('Error al cargar pedidos:', err);
        this.error.set('No se pudo conectar con la API en ' + this.pedidoService.url);
        this.cargando.set(false);
      }
    });
  }

  contarPorEstado(estado: string): number {
    return this.pedidos().filter(p => p.estado?.toLowerCase() === estado.toLowerCase()).length;
  }

  claseEstado(estado: string): string {
    switch (estado?.toLowerCase()) {
      case 'recibido': return 'estado-badge estado-recibido';
      case 'en preparación':
      case 'en preparacion': return 'estado-badge estado-preparacion';
      case 'listo': return 'estado-badge estado-listo';
      case 'entregado': return 'estado-badge estado-entregado';
      default: return 'estado-badge';
    }
  }

  avanzarEstado(pedido: Pedido): void {
    const siguienteEstado: Record<string, string> = {
      'Recibido': 'En preparación',
      'En preparación': 'Listo',
      'Listo': 'Entregado'
    };

    const nuevo = siguienteEstado[pedido.estado];
    if (!nuevo) return;

    this.actualizandoId.set(pedido.id);
    this.pedidoService.actualizarEstado(pedido.id, nuevo).subscribe({
      next: () => {
        this.actualizandoId.set(null);
        this.pedidos.update(lista =>
          lista.map(p => p.id === pedido.id ? { ...p, estado: nuevo } : p)
        );
      },
      error: (err) => {
        this.actualizandoId.set(null);
        const mensaje = typeof err?.error === 'string' && err.error.trim()
          ? err.error
          : (err.message || 'Error del servidor');
        alert(`No se pudo actualizar el estado: ${mensaje}`);
      }
    });
  }
}
