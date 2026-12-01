import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PlatoService } from '../../services/plato-service';
import { Plato } from '../../models/plato';
import { Buscador } from '../buscador/buscador';

@Component({
  selector: 'app-lista-platos',
  imports: [CurrencyPipe, RouterLink, FormsModule, Buscador],
  templateUrl: './lista-platos.html',
  styleUrl: './lista-platos.css'
})
export class ListaPlatos implements OnInit {
  platoService = inject(PlatoService);

  busqueda = signal('');
  categoriaSeleccionada = signal<number | 'todas'>('todas');
  mensajeExito = signal('');
  platoAEliminar = signal<Plato | null>(null);
  eliminando = signal(false);

  // Platos filtrados por búsqueda y categoría
  platosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const cat = this.categoriaSeleccionada();

    return this.platoService.platos().filter(p => {
      const coincideCat = cat === 'todas' || Number(p.categoriaId) === Number(cat);
      const coincideTexto = !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto);
      return coincideCat && coincideTexto;
    });
  });

  ngOnInit(): void {
    if (this.platoService.platos().length === 0) {
      this.platoService.cargar();
    }
  }

  solicitarEliminar(plato: Plato): void {
    this.platoAEliminar.set(plato);
  }

  cancelarEliminar(): void {
    this.platoAEliminar.set(null);
  }

  ejecutarEliminar(): void {
    const plato = this.platoAEliminar();
    if (!plato) return;

    this.eliminando.set(true);
    this.platoService.eliminar(plato.id).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.platoAEliminar.set(null);
        this.mensajeExito.set(`El plato "${plato.nombre}" fue eliminado exitosamente.`);
        setTimeout(() => this.mensajeExito.set(''), 4000);
      },
      error: (err) => {
        this.eliminando.set(false);
        console.error('Error al eliminar plato:', err);
        alert(`No se pudo eliminar el plato en la API: ${err.message || 'Error del servidor'}`);
      }
    });
  }
}

