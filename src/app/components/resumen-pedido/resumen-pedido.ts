import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../services/pedido-service';

@Component({
  selector: 'app-resumen-pedido',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './resumen-pedido.html',
  styleUrl: './resumen-pedido.css'
})
export class ResumenPedido {
  pedido = inject(PedidoService);
  private router = inject(Router);

  mostrarModal = signal(false);
  enviando = signal(false);
  mensajeExito = signal('');
  errorEnvio = signal('');
  mesaNumero = signal<number>(1);
  clienteNombre = signal('');
  ultimoPedidoId = signal<number | null>(null);

  abrirModal(): void {
    const mesaActual = this.pedido.mesaActual();
    this.mesaNumero.set(mesaActual && mesaActual > 0 ? mesaActual : 1);
    this.clienteNombre.set(this.pedido.clienteActual());
    this.mensajeExito.set('');
    this.errorEnvio.set('');
    this.ultimoPedidoId.set(null);
    this.mostrarModal.set(true);
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
  }

  confirmarPedido(): void {
    if (this.pedido.cantidad() === 0) return;

    const numMesa = Number(this.mesaNumero());
    if (!numMesa || numMesa <= 0) {
      this.errorEnvio.set('Por favor ingresa un número de mesa válido mayor a 0');
      return;
    }

    this.pedido.clienteActual.set(this.clienteNombre().trim());
    this.enviando.set(true);
    this.errorEnvio.set('');
    this.mensajeExito.set('');

    this.pedido.enviarPedido(numMesa).subscribe({
      next: (pedidoCreado) => {
        this.enviando.set(false);
        this.ultimoPedidoId.set(pedidoCreado.id);
        this.mensajeExito.set(`¡Pedido #${pedidoCreado.id} enviado exitosamente a cocina para la Mesa ${numMesa}!`);
      },
      error: (err) => {
        console.warn('Error al enviar pedido:', err);
        this.enviando.set(false);
        const mensajeBackend = typeof err?.error === 'string' && err.error.trim()
          ? err.error
          : `No se pudo conectar con la API en ${this.pedido.url}. Revisa que el backend esté ejecutándose.`;
        this.errorEnvio.set(mensajeBackend);
      }
    });
  }

  irATicketPedido(): void {
    const id = this.ultimoPedidoId();
    this.cerrarModal();
    if (id) {
      this.router.navigate(['/ticket', id]);
    } else {
      this.router.navigate(['/ticket']);
    }
  }

  irAPedidos(): void {
    this.cerrarModal();
    this.router.navigate(['/pedidos']);
  }
}
