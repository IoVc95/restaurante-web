import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ResumenPedido } from './components/resumen-pedido/resumen-pedido';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ResumenPedido],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
