import { Component, inject, signal, OnInit, input, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { PlatoService } from '../../services/plato-service';
import { PedidoService } from '../../services/pedido-service';
import { Plato } from '../../models/plato';

@Component({
  selector: 'app-detalle-plato',
  imports: [CurrencyPipe, UpperCasePipe, RouterLink],
  templateUrl: './detalle-plato.html',
  styleUrl: './detalle-plato.css'
})
export class DetallePlato implements OnInit {
  // Recibe el parámetro :id de la ruta mediante input() o ActivatedRoute
  id = input<string>('');

  platoService = inject(PlatoService);
  pedido = inject(PedidoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  plato = signal<Plato | null>(null);
  cargando = signal(true);
  errorMensaje = signal('');
  eliminando = signal(false);
  mostrarModalEliminar = signal(false);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const rawId = params.get('id') || this.id();
        this.cargarPlato(Number(rawId));
      });
  }

  private cargarPlato(id: number): void {
    if (!id || isNaN(id)) {
      this.errorMensaje.set('ID de plato inválido.');
      this.cargando.set(false);
      return;
    }

    this.errorMensaje.set('');

    // Buscar primero en la lista local
    const local = this.platoService.platos().find(p => p.id === id);

    if (local) {
      this.plato.set(local);
      this.platoService.seleccionado.set(local);
      this.cargando.set(false);
    } else {
      this.cargando.set(true);
    }

    // Consultar el endpoint GET /platos/{id}
    this.platoService.obtener(id).subscribe({
      next: (datos) => {
        this.plato.set(datos);
        this.platoService.seleccionado.set(datos);
        this.errorMensaje.set('');
        this.cargando.set(false);
      },
      error: (err) => {
        if (!local) {
          console.error('Error al obtener plato de la API:', err);
          this.errorMensaje.set(
            `No se pudo encontrar el plato #${id} en la API (${this.platoService.url}/${id}).`
          );
        }
        this.cargando.set(false);
      }
    });
  }

  agregarAlPedido(): void {
    const p = this.plato();
    if (p) {
      this.pedido.agregar(p);
    }
  }

  quitarDelPedido(): void {
    const p = this.plato();
    if (p) {
      this.pedido.quitar(p);
    }
  }

  confirmarEliminar(): void {
    this.mostrarModalEliminar.set(true);
  }

  cancelarEliminar(): void {
    this.mostrarModalEliminar.set(false);
  }

  ejecutarEliminar(): void {
    const p = this.plato();
    if (!p) return;

    this.eliminando.set(true);

    this.platoService.eliminar(p.id).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.platoService.seleccionado.set(null);
        this.router.navigate(['/platos']);
      },
      error: (err) => {
        this.eliminando.set(false);
        console.error('Error al eliminar plato:', err);
        alert(`Error al eliminar: ${typeof err.error === 'string' ? err.error : (err.message || 'Error en el servidor')}`);
      }
    });
  }
}
