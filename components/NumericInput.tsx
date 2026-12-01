"use client";
import { useState } from "react";

import { formatearMonto, leerMonto, montoParaEditar } from "@/lib/numero-escrito";

/**
 * El campo de monto, con el formato de aquí: 8.475,50.
 *
 * Fuera de foco muestra el monto formateado; al entrar lo cambia por la forma
 * editable, sin separador de miles y con coma decimal. Esa segunda parte es la
 * que estaba mal: ponía `String(valor)`, o sea "84.75" con punto, y al salir
 * lo volvía a leer con una regla que trataba el punto como separador de miles.
 * Entrar y salir sin tocar nada convertía 84,75 en 8.475 — cien veces el
 * sueldo, en silencio (AC Consulting, 2026-12-01).
 */
export function NumericInput({
  value,
  onChange,
  className,
  placeholder,
  disabled,
  "aria-label": ariaLabel,
}: {
  value: number;
  onChange: (n: number) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const [focused, setFocused] = useState(false);
  /*
   * Lo que hay escrito mientras se edita. Solo se mira con el campo en foco
   * —fuera de foco se muestra `formatearMonto(value)`—, así que no hace falta
   * mantenerlo sincronizado con un efecto: lo pone `onFocus` al entrar.
   */
  const [raw, setRaw] = useState(() => montoParaEditar(value));

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={ariaLabel}
      placeholder={placeholder}
      disabled={disabled}
      value={focused ? raw : formatearMonto(value)}
      className={className}
      onFocus={() => { setFocused(true); setRaw(montoParaEditar(value)); }}
      onBlur={() => { setFocused(false); onChange(leerMonto(raw)); }}
      onChange={(e) => {
        /*
         * Se deja escribir con dígitos, punto y coma, y nada más. No se
         * reordenan los separadores mientras escribe —antes se hacía, y
         * convertía "1.234.567" en "1.234567"—: de interpretarlos se encarga
         * `leerMonto`, que mira cuál es el último.
         */
        const escrito = e.target.value.replace(/[^\d.,]/g, "");
        setRaw(escrito);
        onChange(leerMonto(escrito));
      }}
    />
  );
}
