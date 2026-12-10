// frontend/src/components/care/LineaTiempo.tsx =============================
import type { RegistroSalud, TipoRegistroSalud, Veterinario } from '../types/tareas';
import type { TonoBadge } from '../types/tareas';
import { cx } from '../ui/cx';
import { Insignia } from '../components/Insignia';
import { capitalizar, formatoFechaCorta } from '../components/formato';

const TONO_TIPO: Record<TipoRegistroSalud, TonoBadge> = {
  vacuna: 'teal',
  desparasitacion: 'warn',
  consulta: 'pink',
  control: 'info',
  cirugia: 'danger',
};

export function LineaTiempo({
  registros,
  veterinarios = [],
}: {
  registros: RegistroSalud[];
  veterinarios?: Veterinario[];
}) {
  return (
    <div className="timeline">
      {registros.map((r) => {
        const tono = TONO_TIPO[r.tipo];
        const vet = veterinarios.find((v) => v.id === r.veterinarioId);
        return (
          <div
            key={r.id}
            className={cx(
              'timeline__item',
              tono === 'pink' && 'timeline__item--pink',
              tono === 'warn' && 'timeline__item--amber',
            )}
          >
            <div className="row spread">
              <strong className="small">{r.nombre}</strong>
              <Insignia tono={tono} punto>{capitalizar(r.tipo)}</Insignia>
            </div>
            <p className="tiny muted" style={{ marginTop: 4 }}>
              {r.aplicadaEn && <>Aplicada: {formatoFechaCorta(r.aplicadaEn)}</>}
              {r.proximaEn && <> · Próxima: {formatoFechaCorta(r.proximaEn)}</>}
              {vet && <> · {vet.nombre}</>}
            </p>
            {r.notas && <p className="small muted" style={{ marginTop: 4 }}>{r.notas}</p>}
          </div>
        );
      })}
    </div>
  );
}