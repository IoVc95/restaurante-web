import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PlatoService } from '../../services/plato-service';

@Component({
  selector: 'app-nuevo-plato',
  imports: [FormsModule, RouterLink],
  templateUrl: './nuevo-plato.html',
  styleUrl: './nuevo-plato.css'
})
export class NuevoPlato {
  platoService = inject(PlatoService);
  private router = inject(Router);

  categorias = this.platoService.categorias;

  nombre = signal('');
  categoriaId = signal(1);
  precio = signal<number | null>(null);
  descripcion = signal('');

  guardando = signal(false);
  errorMensaje = signal('');

  guardar(): void {
    const nombreVal = this.nombre().trim();
    const descVal = this.descripcion().trim();
    const precioVal = Number(this.precio());
    const catVal = Number(this.categoriaId());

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

    const nuevoPlato = {
      nombre: nombreVal,
      descripcion: descVal,
      precio: precioVal,
      categoriaId: catVal
    };

    this.platoService.crear(nuevoPlato).subscribe({
      next: (creado) => {
        this.guardando.set(false);
        this.router.navigate(['/platos']);
      },
      error: (err) => {
        this.guardando.set(false);
        console.error('Error al crear plato en la API:', err);
        const mensaje = typeof err?.error === 'string' && err.error.trim()
          ? err.error
          : `No se pudo guardar el plato en la API (${this.platoService.url}). Verifique que el backend esté funcionando.`;
        this.errorMensaje.set(mensaje);
      }
    });
  }
}
