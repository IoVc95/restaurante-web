export interface LineaPedidoItem {
    platoId: number;
    nombre: string;
    precio: number;
    cantidad: number;
}

export interface Pedido {
    id: number;
    mesa: number;
    lineas: LineaPedidoItem[];
    subtotal: number;
    iva: number;
    total: number;
    estado: string;
    fecha: string;
}

export interface PedidoNuevo {
    mesa: number;
    lineas: { platoId: number; cantidad: number }[];
}

export type LineaPedido = LineaPedidoItem;

export interface Ticket {
    mesa: number;
    fecha: Date | string;
    cliente?: string;
    lineas: LineaPedido[];
    subtotal: number;
    iva: number;
    total: number;
}