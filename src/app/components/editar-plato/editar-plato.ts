import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PlatoService } from '../../services/plato-service';
import { Plato } from '../../models/plato';

@Component({
  selector: 'app-editar-plato',
  imports: [FormsModule, RouterLink],
  templateUrl: './editar-plato.html',
  styleUrl: './editar-plato.css'
})
export class EditarPlato implements OnInit {
  platoService = inject(PlatoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  categorias = this.platoService.categorias;

  platoId = signal<number>(0);
  nombre = signal('');
  categoriaId = signal(1);
  precio = signal<number | null>(null);
  descripcion = signal('');

  cargando = signal(true);
  guardando = signal(false);
  errorMensaje = signal('');

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);

    if (!id || isNaN(id)) {
      this.errorMensaje.set('ID de plato inválido');
      this.cargando.set(false);
      return;
    }

    this.platoId.set(id);

    // Intentar buscar primero en la lista cargada en el signal
    const platoExistente = this.platoService.platos().find(p => p.id === id);
    if (platoExistente) {
      this.cargarFormulario(platoExistente);
      this.cargando.set(false);
    }

    // Consultar la API para obtener los datos más recientes (GET /platos/{id})
    this.platoService.obtener(id).subscribe({
      next: (plato) => {
        this.cargarFormulario(plato);
        this.cargando.set(false);
      },
      error: (err) => {
        console.warn('No se pudo obtener de la API, usando datos locales si existen:', err);
        if (!platoExistente) {
          this.errorMensaje.set(`No se pudo cargar el plato con ID #${id} desde la API (${this.platoService.url}/${id}).`);
        }
        this.cargando.set(false);
      }
    });
  }

  private cargarFormulario(plato: Plato): void {
    this.nombre.set(plato.nombre);
    this.categoriaId.set(plato.categoriaId);
    this.precio.set(plato.precio);
    this.descripcion.set(plato.descripcion);
  }

  guardar(): void {
    const nombreVal = this.nombre().trim();
    const descVal = this.descripcion().trim();
    const precioVal = Number(this.precio());
    const catVal = Number(this.categoriaId());
    const id = this.platoId();

    if (!nombreVal || nombreVal.length < 3) {
      this.errorMensaje.set('El nombre del plato debe tener al menos 3 caracteres.');
      return;
    }

    if (!precioVal || precioVal <= 0) {
      this.errorMensaje.set('El precio debe ser un número mayor a 0.');
      return;
    }

    if (!descVal) {
      this.errorMensaje.set('La descripción es obligatoria.');
      return;
    }

    this.guardando.set(true);
    this.errorMensaje.set('');

    const platoActualizado: Plato = {
      id,
      nombre: nombreVal,
      descripcion: descVal,
      precio: precioVal,
      categoriaId: catVal
    };

    this.platoService.actualizar(id, platoActualizado).subscribe({
      next: () => {
        this.guardando.set(false);
        this.router.navigate(['/platos']);
      },
      error: (err) => {
        this.guardando.set(false);
        console.error('Error al actualizar plato en la API:', err);
        const mensaje = typeof err?.error === 'string' && err.error.trim()
          ? err.error
          : `No se pudo actualizar en la API (PUT ${this.platoService.url}/${id}). Verifique que el backend esté funcionando.`;
        this.errorMensaje.set(mensaje);
      }
    });
  }
}
