// frontend/src/components/ui/Campos.tsx ====================================
import { useId } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cx } from '../ui/cx';

interface BaseCampo {
  etiqueta?: ReactNode;
  requerido?: boolean;
  error?: string;
  ayuda?: string;
}

function Envoltorio({
  id,
  etiqueta,
  requerido,
  error,
  ayuda,
  children,
}: BaseCampo & { id: string; children: ReactNode }) {
  return (
    <div className={cx('field', error && 'field--error')}>
      {etiqueta && (
        <label className="label" htmlFor={id}>
          {etiqueta}
          {requerido && <span className="label__req"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="hint hint--error" role="alert">{error}</span>
      ) : ayuda ? (
        <span className="hint">{ayuda}</span>
      ) : null}
    </div>
  );
}

export function Entrada({
  etiqueta, requerido, error, ayuda, busqueda, className, id, ...resto
}: BaseCampo & InputHTMLAttributes<HTMLInputElement> & { busqueda?: boolean }) {
  const auto = useId();
  const idReal = id ?? auto;
  return (
    <Envoltorio id={idReal} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda}>
      <input
        id={idReal}
        className={cx('input', busqueda && 'input--search', className)}
        aria-invalid={error ? true : undefined}
        {...resto}
      />
    </Envoltorio>
  );
}

export function Seleccion({
  etiqueta, requerido, error, ayuda, className, id, children, ...resto
}: BaseCampo & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const idReal = id ?? auto;
  return (
    <Envoltorio id={idReal} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda}>
      <select id={idReal} className={cx('select', className)} aria-invalid={error ? true : undefined} {...resto}>
        {children}
      </select>
    </Envoltorio>
  );
}

export function AreaTexto({
  etiqueta, requerido, error, ayuda, className, id, ...resto
}: BaseCampo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const idReal = id ?? auto;
  return (
    <Envoltorio id={idReal} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda}>
      <textarea id={idReal} className={cx('textarea', className)} aria-invalid={error ? true : undefined} {...resto} />
    </Envoltorio>
  );
}

export function Casilla({ children, className, ...resto }: InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }) {
  return (
    <label className={cx('check', className)}>
      <input type="checkbox" {...resto} />
      <span>{children}</span>
    </label>
  );
}