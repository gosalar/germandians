import { Link } from 'react-router';

import type { ApplicationRoute } from '@/utils/applicationPlan';

import { APPLICATION_PLAN_COPY, APPLICATION_ROUTE_OPTIONS } from '../data';
import styles from './styles.module.scss';

interface RouteSelectorProps {
  namePrefix: string;
  value: ApplicationRoute;
  onChange: (next: ApplicationRoute) => void;
}

export default function RouteSelector({ namePrefix, value, onChange }: RouteSelectorProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{APPLICATION_PLAN_COPY.form.routeLegend}</legend>
      <p className={styles.fieldHint}>{APPLICATION_PLAN_COPY.form.routeHint}</p>
      <div className={styles.routeList}>
        {APPLICATION_ROUTE_OPTIONS.map((option) => {
          const inputId = `${namePrefix}-route-${option.value}`;
          const selected = value === option.value;
          return (
            <div key={option.value} className={styles.routeRow} data-selected={selected || undefined}>
              <label htmlFor={inputId} className={styles.routeLabel}>
                <input
                  id={inputId}
                  type="radio"
                  name={`${namePrefix}-route`}
                  value={option.value}
                  checked={selected}
                  onChange={() => onChange(option.value)}
                  className={styles.radioInput}
                />
                <span>{option.label}</span>
              </label>
              <Link to={option.guideHref} className={styles.routeGuideLink}>
                {option.guideLabel}
              </Link>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
