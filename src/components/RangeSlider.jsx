import { useId } from 'react';
import './RangeSlider.css';

export default function RangeSlider({ label, value, onChange, min = 0, max = 100, valueSuffix = '%' }) {
  const id = useId();
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="range-slider">
      <label className="range-slider__label" htmlFor={id}>
        {label}
      </label>
      <div className="range-slider__row">
        <input
          id={id}
          className="range-slider__input"
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            background: `linear-gradient(90deg, #00d2c1 0%, #5ad0ff ${percent}%, #2a2a2a ${percent}%, #2a2a2a 100%)`,
          }}
        />
        <span className="range-slider__value">{value}{valueSuffix}</span>
      </div>
    </div>
  );
}
