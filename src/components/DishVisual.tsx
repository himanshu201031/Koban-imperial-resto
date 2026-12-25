import { useState } from 'react';
import { DishItem } from '../data/dishes';

interface DishVisualProps {
  dish: DishItem;
  variant: 'plate' | 'compartment';
  className?: string;
}

export function DishVisual({ dish, variant, className = '' }: DishVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const zoom =
    variant === 'plate'
      ? dish.plateZoom ?? 1.12
      : dish.compartmentZoom ?? 1.24;

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{ backgroundColor: dish.accentBg }}
    >
      {!imgFailed ? (
        <img
          src={dish.imageSrc}
          alt={`${dish.name} (${dish.jpName})`}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center text-white">
          <span className="font-jp text-sm font-black">
            {dish.jpName}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
            {dish.name}
          </span>
        </div>
      )}
    </div>
  );
}
