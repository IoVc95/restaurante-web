import { Routes } from '@angular/router';
import { Carta } from './components/carta/carta';
import { Mesas } from './components/mesas/mesas';
import { Pedidos } from './components/pedidos/pedidos';
import { ListaPlatos } from './components/listar-platos/lista-platos';
import { NuevoPlato } from './components/nuevo-plato/nuevo-plato';
import { EditarPlato } from './components/editar-plato/editar-plato';
import { DetallePlato } from './components/detalle-plato/detalle-plato';
import { TicketPedido } from './components/ticket-pedido/ticket-pedido';
import { NoEncontrado } from './components/no-encontrado/no-encontrado';

export const routes: Routes = [
  { path: '', redirectTo: 'carta', pathMatch: 'full' },
  { path: 'carta', component: Carta, title: 'Carta | Restaurante ITQ' },
  { path: 'menu', redirectTo: 'carta', pathMatch: 'full' },
  { path: 'mesas', component: Mesas, title: 'Mesas & Códigos QR | Restaurante ITQ' },
  { path: 'pedidos', component: Pedidos, title: 'Gestión de Pedidos | Restaurante ITQ' },
  { path: 'platos', component: ListaPlatos, title: 'Gestión de Platos | Restaurante ITQ' },
  { path: 'platos/nuevo', component: NuevoPlato, title: 'Nuevo Plato | Restaurante ITQ' },
  { path: 'platos/editar/:id', component: EditarPlato, title: 'Editar Plato | Restaurante ITQ' },
  { path: 'platos/:id', component: DetallePlato, title: 'Detalle de Plato | Restaurante ITQ' },
  { path: 'ticket', component: TicketPedido, title: 'Ticket del Pedido | Restaurante ITQ' },
  { path: 'ticket/:id', component: TicketPedido, title: 'Ticket del Pedido | Restaurante ITQ' },
  { path: '**', component: NoEncontrado, title: '404 No Encontrado | Restaurante ITQ' }
];
