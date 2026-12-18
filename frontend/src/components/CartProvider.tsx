"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { aCentimos, centimosAPrecio } from "@/lib/api";

export type ItemCarrito = {
  varianteId: number;
  productoId: number;
  nombre: string;
  imagen: string | null;
  color: string;
  talla: string | null;
  precio: string;
  stock: number;
  cantidad: number;
};

export type NuevoItemCarrito = Omit<ItemCarrito, "cantidad">;

type ContextoCarrito = {
  items: ItemCarrito[];
  cargado: boolean;
  totalUnidades: number;
  subtotalReferencia: string;
  agregar: (item: NuevoItemCarrito, cantidad: number) => void;
  actualizarCantidad: (varianteId: number, cantidad: number) => void;
  quitar: (varianteId: number) => void;
  vaciar: () => void;
};

const CLAVE_CARRITO = "carrito-jya-v1";

const CarritoContext = createContext<ContextoCarrito | null>(null);

function esItemValido(valor: unknown): valor is ItemCarrito {
  if (!valor || typeof valor !== "object") {
    return false;
  }

  const item = valor as Record<string, unknown>;
  return (
    typeof item.varianteId === "number" &&
    typeof item.productoId === "number" &&
    typeof item.nombre === "string" &&
    typeof item.color === "string" &&
    typeof item.precio === "string" &&
    typeof item.stock === "number" &&
    typeof item.cantidad === "number" &&
    item.cantidad > 0 &&
    item.stock > 0
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CLAVE_CARRITO);
      if (guardado) {
        const parsed = JSON.parse(guardado) as unknown;
        if (Array.isArray(parsed)) {
          setItems(parsed.filter(esItemValido));
        }
      }
    } catch {
      // Si el carrito guardado está corrupto, empezamos vacío.
    } finally {
      setCargado(true);
    }
  }, []);

  useEffect(() => {
    if (!cargado) {
      return;
    }

    try {
      window.localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
    } catch {
      // El almacenamiento puede no estar disponible; el carrito sigue en memoria.
    }
  }, [items, cargado]);

  const agregar = useCallback((item: NuevoItemCarrito, cantidad: number) => {
    if (item.stock <= 0) {
      return;
    }

    const cantidadSegura = Math.min(
      Math.max(1, Math.trunc(cantidad)),
      item.stock
    );

    setItems((actuales) => {
      const existente = actuales.find(
        (actual) => actual.varianteId === item.varianteId
      );

      if (existente) {
        return actuales.map((actual) =>
          actual.varianteId === item.varianteId
            ? {
                ...actual,
                ...item,
                cantidad: Math.min(
                  actual.cantidad + cantidadSegura,
                  item.stock
                ),
              }
            : actual
        );
      }

      return [...actuales, { ...item, cantidad: cantidadSegura }];
    });
  }, []);

  const actualizarCantidad = useCallback(
    (varianteId: number, cantidad: number) => {
      setItems((actuales) =>
        actuales.map((item) =>
          item.varianteId === varianteId
            ? {
                ...item,
                cantidad: Math.min(
                  Math.max(1, Math.trunc(cantidad)),
                  item.stock
                ),
              }
            : item
        )
      );
    },
    []
  );

  const quitar = useCallback((varianteId: number) => {
    setItems((actuales) =>
      actuales.filter((item) => item.varianteId !== varianteId)
    );
  }, []);

  const vaciar = useCallback(() => {
    setItems([]);
  }, []);

  const { totalUnidades, subtotalReferencia } = useMemo(() => {
    let unidades = 0;
    let centimos = 0;

    for (const item of items) {
      unidades += item.cantidad;
      centimos += aCentimos(item.precio) * item.cantidad;
    }

    return {
      totalUnidades: unidades,
      subtotalReferencia: centimosAPrecio(centimos),
    };
  }, [items]);

  const valor = useMemo<ContextoCarrito>(
    () => ({
      items,
      cargado,
      totalUnidades,
      subtotalReferencia,
      agregar,
      actualizarCantidad,
      quitar,
      vaciar,
    }),
    [
      items,
      cargado,
      totalUnidades,
      subtotalReferencia,
      agregar,
      actualizarCantidad,
      quitar,
      vaciar,
    ]
  );

  return (
    <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
  );
}

export function useCarrito(): ContextoCarrito {
  const contexto = useContext(CarritoContext);

  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de CartProvider");
  }

  return contexto;
}
