import { ChangeDetectionStrategy, Component } from '@angular/core';

interface Particle {
  left: number;     // %
  size: number;     // px
  duration: number; // s
  delay: number;    // s (отрицательная — чтобы частицы уже были на экране при загрузке)
  drift: number;    // px, горизонтальный снос
  hue: 'c' | 'm' | 'v';
}

/**
 * Чисто декоративный фон «неонового голо-терминала».
 * Все анимации — CSS (transform / opacity), стили лежат в styles.css (секция NEON BACKGROUND).
 */
@Component({
  selector: 'app-neon-background',
  templateUrl: './neon-background.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'neon-bg', 'aria-hidden': 'true' },
})
export class NeonBackground {
  protected readonly particles: Particle[] = Array.from({ length: 28 }, (_, i) => {
    const r = (n: number) => {
      // детерминированный псевдослучай — одинаковая картинка при каждой загрузке
      const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const hues: Particle['hue'][] = ['c', 'm', 'v'];
    return {
      left: r(1) * 100,
      size: 1.5 + r(2) * 2.5,
      duration: 14 + r(3) * 18,
      delay: -r(4) * 30,
      drift: (r(5) - 0.5) * 120,
      hue: hues[i % 3],
    };
  });
}
