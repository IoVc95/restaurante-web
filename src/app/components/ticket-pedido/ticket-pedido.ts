import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { combineLatest } from 'rxjs';
import { PedidoService } from '../../services/pedido-service';
import { Pedido, Ticket } from '../../models/pedido';

@Component({
  selector: 'app-ticket-pedido',
  imports: [CurrencyPipe, DatePipe, UpperCasePipe, RouterLink, FormsModule],
  templateUrl: './ticket-pedido.html',
  styleUrl: './ticket-pedido.css'
})
export class TicketPedido implements OnInit {
  pedidoService = inject(PedidoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  pedidoRemoto = signal<Pedido | null>(null);
  pedidoIdConsultado = signal<number | null>(null);
  cargando = signal(false);
  errorCarga = signal('');
  enviando = signal(false);
  errorEnvio = signal('');
  mensajeExito = signal('');

  esPedidoGuardado = computed(() => this.pedidoIdConsultado() !== null);

  ticket = computed<Ticket>(() => {
    const remoto = this.pedidoRemoto();
    if (remoto) {
      return {
        mesa: remoto.mesa,
        fecha: remoto.fecha,
        cliente: 'Consumidor final',
        lineas: remoto.lineas,
        subtotal: remoto.subtotal,
        iva: remoto.iva,
        total: remoto.total
      };
    }
    return this.pedidoService.ticket();
  });

  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, query]) => {
        const rawId = params.get('id') || query.get('pedidoId');
        if (rawId) {
          const id = Number(rawId);
          if (!isNaN(id) && id > 0) {
            this.cargarPedidoGuardado(id);
            return;
          }
        }
        this.pedidoIdConsultado.set(null);
        this.pedidoRemoto.set(null);
        this.errorCarga.set('');
      });
  }

  private cargarPedidoGuardado(id: number): void {
    this.pedidoIdConsultado.set(id);
    this.errorCarga.set('');

    const ultimo = this.pedidoService.ultimoPedido();
    if (ultimo && ultimo.id === id) {
      this.pedidoRemoto.set(ultimo);
    }

    this.cargando.set(true);
    this.pedidoService.obtenerPorId(id).subscribe({
      next: (pedido) => {
        this.pedidoRemoto.set(pedido);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        if (!this.pedidoRemoto()) {
          this.errorCarga.set(
            typeof err?.error === 'string' && err.error.trim()
              ? err.error
              : `No se pudo obtener el pedido #${id} desde la API.`
          );
        }
      }
    });
  }

  cambiarMesa(valor: number): void {
    const mesa = Number(valor);
    if (!isNaN(mesa) && mesa > 0) {
      this.pedidoService.mesaActual.set(mesa);
    }
  }

  cambiarCliente(valor: string): void {
    this.pedidoService.clienteActual.set(valor);
  }

  enviarOrdenDesdeTicket(): void {
    if (this.pedidoService.cantidad() === 0 || this.enviando()) return;

    const mesa = this.pedidoService.mesaActual() ?? 1;
    this.enviando.set(true);
    this.errorEnvio.set('');
    this.mensajeExito.set('');

    this.pedidoService.enviarPedido(mesa).subscribe({
      next: (creado) => {
        this.enviando.set(false);
        this.mensajeExito.set(`Pedido #${creado.id} enviado a cocina para la Mesa #${creado.mesa}.`);
        this.router.navigate(['/ticket', creado.id]);
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorEnvio.set(
          typeof err?.error === 'string' && err.error.trim()
            ? err.error
            : `No se pudo enviar el pedido a ${this.pedidoService.url}.`
        );
      }
    });
  }

  imprimir(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}
