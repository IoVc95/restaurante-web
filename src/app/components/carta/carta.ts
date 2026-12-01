import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PlatoService } from '../../services/plato-service';
import { PedidoService } from '../../services/pedido-service';
import { TarjetaPlato } from '../tarjeta-plato/tarjeta-plato';
import { Buscador } from '../buscador/buscador';

@Component({
  selector: 'app-carta',
  imports: [TarjetaPlato, RouterLink, Buscador],
  templateUrl: './carta.html',
  styleUrl: './carta.css'
})
export class Carta implements OnInit {
  platoService = inject(PlatoService);
  pedido = inject(PedidoService);
  private route = inject(ActivatedRoute);

  busqueda = signal('');

  categorias = this.platoService.categorias;
  categoriaActual = signal(1);

  // Filtra por categoría seleccionada y por el texto del buscador
  platosVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const catActual = Number(this.categoriaActual());

    return this.platoService.platos().filter(p => {
      const coincideCat = Number(p.categoriaId) === catActual;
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

    // Si el cliente escaneó el código QR (?mesa=X), asignamos automáticamente la mesa activa
    this.route.queryParamMap.subscribe(params => {
      const mesaParam = params.get('mesa');
      if (mesaParam) {
        const numMesa = parseInt(mesaParam, 10);
        if (!isNaN(numMesa) && numMesa > 0) {
          this.pedido.mesaActual.set(numMesa);
        }
      }
    });
  }
}
