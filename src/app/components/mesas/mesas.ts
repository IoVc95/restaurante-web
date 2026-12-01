import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MesaService } from '../../services/mesa-service';
import { PedidoService } from '../../services/pedido-service';
import { Mesa } from '../../models/mesa';

@Component({
  selector: 'app-mesas',
  imports: [FormsModule],
  templateUrl: './mesas.html',
  styleUrl: './mesas.css'
})
export class Mesas implements OnInit {
  mesaService = inject(MesaService);
  private pedidoService = inject(PedidoService);
  private router = inject(Router);

  mostrarModalCrear = signal(false);
  nuevoNumero = signal<number | null>(null);
  nuevaCapacidad = signal<number>(4);
  guardando = signal(false);
  errorModal = signal('');

  mesaAEliminar = signal<Mesa | null>(null);
  eliminando = signal(false);

  // Control de imágenes QR con error para mostrar fallback
  qrErrores = signal<Record<number, boolean>>({});

  ngOnInit(): void {
    if (this.mesaService.mesas().length === 0) {
      this.mesaService.cargar();
    }
  }

  recargar(): void {
    this.qrErrores.set({});
    this.mesaService.cargar();
  }

  marcarQrError(mesaId: number): void {
    this.qrErrores.update(actual => ({ ...actual, [mesaId]: true }));
  }

  tieneErrorQr(mesaId: number): boolean {
    return !!this.qrErrores()[mesaId];
  }

  obtenerUrlFrontend(numeroMesa: number): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4200';
    return `${origin}/carta?mesa=${numeroMesa}`;
  }

  abrirCartaMesa(numeroMesa: number): void {
    this.pedidoService.mesaActual.set(numeroMesa);
    this.router.navigate(['/carta'], { queryParams: { mesa: numeroMesa } });
  }

  descargarQr(mesa: Mesa): void {
    const url = this.mesaService.obtenerUrlQr(mesa.id);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `QR-Mesa-${mesa.numero}.png`;
    enlace.target = '_blank';
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
  }

  imprimirMesa(mesa: Mesa): void {
    if (typeof window === 'undefined') return;
    const ventana = window.open('', '_blank', 'width=600,height=700');
    if (!ventana) return;

    const qrUrl = this.mesaService.obtenerUrlQr(mesa.id);
    const linkUrl = this.obtenerUrlFrontend(mesa.numero);

    ventana.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Mesa ${mesa.numero} - QR Carta</title>
        <style>
          body { font-family: 'DM Sans', sans-serif; text-align: center; padding: 40px; color: #183A32; }
          .tarjeta-impresion { border: 3px solid #183A32; border-radius: 20px; padding: 30px; max-width: 400px; margin: 0 auto; }
          h1 { margin: 0; font-size: 28px; }
          h2 { color: #C96F45; margin: 10px 0 20px 0; font-size: 36px; }
          img { width: 260px; height: 260px; border: 1px solid #ddd; border-radius: 12px; }
          p { color: #555; font-size: 14px; margin-top: 15px; }
          .url { font-family: monospace; font-size: 12px; color: #777; word-break: break-all; }
        </style>
      </head>
      <body>
        <div class="tarjeta-impresion">
          <h1>🍲 Restaurante ITQ</h1>
          <h2>Mesa #${mesa.numero}</h2>
          <img src="${qrUrl}" alt="QR Mesa ${mesa.numero}" />
          <p>Escanea este código QR con tu celular para ver la carta y pedir.</p>
          <div class="url">${linkUrl}</div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `);
    ventana.document.close();
  }

  abrirCrearMesa(): void {
    const siguiente = this.mesaService.mesas().length > 0
      ? Math.max(...this.mesaService.mesas().map(m => m.numero)) + 1
      : 1;
    this.nuevoNumero.set(siguiente);
    this.nuevaCapacidad.set(4);
    this.errorModal.set('');
    this.mostrarModalCrear.set(true);
  }

  cerrarCrearMesa(): void {
    this.mostrarModalCrear.set(false);
  }

  guardarMesa(): void {
    const num = Number(this.nuevoNumero());
    const cap = Number(this.nuevaCapacidad());

    if (!num || num <= 0) {
      this.errorModal.set('El número de mesa debe ser mayor a 0');
      return;
    }

    if (!cap || cap <= 0) {
      this.errorModal.set('La capacidad debe ser mayor a 0');
      return;
    }

    this.guardando.set(true);
    this.mesaService.crear({ numero: num, capacidad: cap }).subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrarCrearMesa();
      },
      error: (err) => {
        this.guardando.set(false);
        const mensaje = typeof err?.error === 'string' && err.error.trim()
          ? err.error
          : `No se pudo crear la mesa en la API (${this.mesaService.url})`;
        this.errorModal.set(mensaje);
      }
    });
  }

  solicitarEliminar(mesa: Mesa): void {
    this.mesaAEliminar.set(mesa);
  }

  cancelarEliminar(): void {
    this.mesaAEliminar.set(null);
  }

  ejecutarEliminar(): void {
    const mesa = this.mesaAEliminar();
    if (!mesa) return;

    this.eliminando.set(true);
    this.mesaService.eliminar(mesa.id).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.mesaAEliminar.set(null);
      },
      error: (err) => {
        this.eliminando.set(false);
        this.mesaAEliminar.set(null);
        alert(typeof err?.error === 'string' ? err.error : 'No se pudo eliminar la mesa en la API.');
      }
    });
  }
}
