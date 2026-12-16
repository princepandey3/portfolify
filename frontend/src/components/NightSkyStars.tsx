interface NightSkyStarsProps {
  variant?: 'hero' | 'banner';
}

const HERO_FALLING_STARS = [
  { top: '-24px', left: '18%', delay: '0s', duration: '4.1s', desktopOnly: false },
  { top: '-16px', left: '38%', delay: '1.1s', duration: '4.6s', desktopOnly: false },
  { top: '-20px', left: '58%', delay: '2.2s', duration: '3.9s', desktopOnly: false },
  { top: '-12px', left: '78%', delay: '0.6s', duration: '4.4s', desktopOnly: false },
  { top: '-18px', left: '94%', delay: '1.8s', duration: '4.2s', desktopOnly: true },
  { top: '12%', left: '46%', delay: '3.1s', duration: '4.5s', desktopOnly: true },
];

const BANNER_FALLING_STARS = [
  { top: '-20px', left: '24%', delay: '0.2s', duration: '4.2s', desktopOnly: false },
  { top: '-14px', left: '62%', delay: '1.6s', duration: '4.5s', desktopOnly: false },
  { top: '-18px', left: '88%', delay: '2.7s', duration: '4.0s', desktopOnly: true },
];

const HERO_TWINKLE_STARS = [
  { top: '16%', left: '10%', sizeClass: 'w-3.5 h-3.5', delay: '0.2s', desktopOnly: false },
  { top: '12%', left: '42%', sizeClass: 'w-3 h-3', delay: '1.1s', desktopOnly: true },
  { top: '22%', left: '66%', sizeClass: 'w-3.5 h-3.5', delay: '1.8s', desktopOnly: true },
  { top: '14%', left: '86%', sizeClass: 'w-4 h-4', delay: '0.9s', desktopOnly: false },
  { top: '34%', left: '26%', sizeClass: 'w-2.5 h-2.5', delay: '2.4s', desktopOnly: true },
  { top: '28%', left: '93%', sizeClass: 'w-3 h-3', delay: '0.5s', desktopOnly: true },
];

const BANNER_TWINKLE_STARS = [
  { top: '18%', left: '14%', sizeClass: 'w-3.5 h-3.5', delay: '0.3s', desktopOnly: false },
  { top: '16%', left: '82%', sizeClass: 'w-4 h-4', delay: '1.2s', desktopOnly: false },
];

export function NightSkyStars({ variant = 'hero' }: NightSkyStarsProps) {
  const falling = variant === 'hero' ? HERO_FALLING_STARS : BANNER_FALLING_STARS;
  const twinkling = variant === 'hero' ? HERO_TWINKLE_STARS : BANNER_TWINKLE_STARS;

  return (
    <>
      {falling.map((star, idx) => (
        <span
          key={`fall-${idx}`}
          className={`falling-star ${star.desktopOnly ? 'hidden md:block' : ''}`}
          style={{
            top: star.top,
            left: star.left,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}

      {twinkling.map((star, idx) => (
        <svg
          key={`twinkle-${idx}`}
          className={`twinkle-star ${star.sizeClass} text-primary-container ${
            star.desktopOnly ? 'hidden md:block' : ''
          }`}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
        </svg>
      ))}
    </>
  );
}
