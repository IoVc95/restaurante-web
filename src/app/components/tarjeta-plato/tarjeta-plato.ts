import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Plato } from '../../models/plato';

@Component({
  selector: 'app-tarjeta-plato',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './tarjeta-plato.html',
  styleUrl: './tarjeta-plato.css'
})
export class TarjetaPlato {
  // Datos que llegan del padre
  plato = input.required<Plato>();
  cantidad = input(0);

  // Eventos que avisan al padre
  agregar = output<Plato>();
  quitar = output<Plato>();
}
