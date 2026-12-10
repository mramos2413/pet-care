// frontend/src/components/ui/Pasos.tsx =====================================
import { Fragment } from 'react';
import { cx } from '../ui/cx';

import { Icono } from './Iconos';

export function Pasos({ pasos, actual }: { pasos: readonly string[]; actual: number }) {
  return (
    <ol className="steps" aria-label="Progreso de la reserva">
      {pasos.map((paso, i) => (
        <Fragment key={paso}>
          {i > 0 && <span className="step-line" aria-hidden="true" />}
          <li
            className={cx('step', i === actual && 'is-active', i < actual && 'is-done')}
            aria-current={i === actual ? 'step' : undefined}
          >
            <span className="step-dot">
              {i < actual ? <Icono nombre="check" tamano={12} /> : i + 1}
            </span>
            {paso}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}