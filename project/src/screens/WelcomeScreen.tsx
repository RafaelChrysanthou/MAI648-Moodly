import React, { useEffect, useRef, useState } from 'react';

interface Props {
  onGetStarted: () => void;
  onLogin: () => void;
}

type Mood = {
  id: string;
  name: string;
  message: string;
  images: [string, string];
};

type CarouselPhoto = {
  id: string;
  moodIndex: number;
  setIndex: number;
  src: string;
};

const AUTO_CHANGE_TIME = 4200;

const moods: Mood[] = [
  {
    id: 'calm',
    name: 'Calm',
    message: 'Slow plans for a softer day.',
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=90',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=90',
    ],
  },
  {
    id: 'cozy',
    name: 'Cozy',
    message: 'Warm places and easy moments.',
    images: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=90',
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=90',
    ],
  },
  {
    id: 'social',
    name: 'Social',
    message: 'Good energy, good people.',
    images: [
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=90',
      'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=90',
    ],
  },
  {
    id: 'explore',
    name: 'Explore',
    message: 'Something new sounds right.',
    images: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=90',
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=90',
    ],
  },
];

const carouselPhotos: CarouselPhoto[] = [
  {
    id: 'calm-1',
    moodIndex: 0,
    setIndex: 0,
    src: moods[0].images[0],
  },
  {
    id: 'cozy-1',
    moodIndex: 1,
    setIndex: 0,
    src: moods[1].images[0],
  },
  {
    id: 'social-1',
    moodIndex: 2,
    setIndex: 0,
    src: moods[2].images[0],
  },
  {
    id: 'explore-1',
    moodIndex: 3,
    setIndex: 0,
    src: moods[3].images[0],
  },
  {
    id: 'calm-2',
    moodIndex: 0,
    setIndex: 1,
    src: moods[0].images[1],
  },
  {
    id: 'cozy-2',
    moodIndex: 1,
    setIndex: 1,
    src: moods[1].images[1],
  },
  {
    id: 'social-2',
    moodIndex: 2,
    setIndex: 1,
    src: moods[2].images[1],
  },
  {
    id: 'explore-2',
    moodIndex: 3,
    setIndex: 1,
    src: moods[3].images[1],
  },
];

export function WelcomeScreen({
  onGetStarted,
  onLogin,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  const intervalRef = useRef<number | null>(null);

  const activePhoto = carouselPhotos[activeIndex];
  const activeMood = activePhoto.moodIndex;
  const mood = moods[activeMood];

  const clearAutoCarousel = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startAutoCarousel = () => {
    clearAutoCarousel();

    intervalRef.current = window.setInterval(() => {
      setActiveIndex((current) => {
        return (current + 1) % carouselPhotos.length;
      });
    }, AUTO_CHANGE_TIME);
  };

  useEffect(() => {
    startAutoCarousel();

    return () => {
      clearAutoCarousel();
    };
  }, []);

  const getRelativePosition = (photoIndex: number) => {
    const total = carouselPhotos.length;

    let difference = photoIndex - activeIndex;

    if (difference > total / 2) {
      difference -= total;
    }

    if (difference < -total / 2) {
      difference += total;
    }

    return difference;
  };

  const getPositionClass = (photoIndex: number) => {
    const position = getRelativePosition(photoIndex);

    if (position === -2) {
      return 'position--2';
    }

    if (position === -1) {
      return 'position--1';
    }

    if (position === 0) {
      return 'position-0';
    }

    if (position === 1) {
      return 'position-1';
    }

    if (position === 2) {
      return 'position-2';
    }

    if (position < -2) {
      return 'position-hidden-left';
    }

    return 'position-hidden-right';
  };

  const handlePhotoClick = (photoIndex: number) => {
    setActiveIndex(photoIndex);
    startAutoCarousel();
  };

  const handleMoodClick = (moodIndex: number) => {
    const possibleIndexes = carouselPhotos
      .map((photo, index) => ({
        photo,
        index,
      }))
      .filter(({ photo }) => photo.moodIndex === moodIndex);

    let bestIndex = possibleIndexes[0].index;
    let bestDistance = Infinity;

    possibleIndexes.forEach(({ index }) => {
      let distance = index - activeIndex;

      const total = carouselPhotos.length;

      if (distance > total / 2) {
        distance -= total;
      }

      if (distance < -total / 2) {
        distance += total;
      }

      if (Math.abs(distance) < bestDistance) {
        bestDistance = Math.abs(distance);
        bestIndex = index;
      }
    });

    setActiveIndex(bestIndex);
    startAutoCarousel();
  };

  const handleImageError = (
    event: React.SyntheticEvent<HTMLImageElement>,
    photoId: string
  ) => {
    const image = event.currentTarget;
    const fallback = `/moods/${photoId}.jpg`;
    if (!image.src.endsWith(fallback)) image.src = fallback;
  };

  const getMoodIcon = (id: string) => {
    switch (id) {
      case 'calm':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20C7.5 17.7 5.3 14.5 5.2 10.2C8.2 10.6 10.5 12.1 12 14.5C13.5 12.1 15.8 10.6 18.8 10.2C18.7 14.5 16.5 17.7 12 20Z" />
            <path d="M12 14.5C9.8 12.4 9.2 9.2 12 5C14.8 9.2 14.2 12.4 12 14.5Z" />
            <path d="M8.2 16.7C5.2 16.2 3.5 14.4 3 11.5C5.2 11.5 7 12.2 8.5 13.7" />
            <path d="M15.8 16.7C18.8 16.2 20.5 14.4 21 11.5C18.8 11.5 17 12.2 15.5 13.7" />
          </svg>
        );

      case 'cozy':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 9H16V14.5C16 17 14 19 11.5 19H9.5C7 19 5 17 5 14.5V9Z" />
            <path d="M16 11H18C19.7 11 20 14.5 16 15" />
            <path d="M8 6C7.2 5.1 7.3 4.2 8 3.4" />
            <path d="M12 6C11.2 5.1 11.3 4.2 12 3.4" />
            <path d="M4 21H18" />
          </svg>
        );

      case 'social':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3" />
            <circle cx="5.5" cy="10" r="2.2" />
            <circle cx="18.5" cy="10" r="2.2" />

            <path d="M7 20V18.5C7 15.8 9.2 14 12 14C14.8 14 17 15.8 17 18.5V20" />
            <path d="M2 19V17.8C2 15.8 3.5 14.5 5.5 14.5C6.2 14.5 6.8 14.7 7.3 15" />
            <path d="M22 19V17.8C22 15.8 20.5 14.5 18.5 14.5C17.8 14.5 17.2 14.7 16.7 15" />
          </svg>
        );

      case 'explore':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M15.8 8.2L13.5 13.5L8.2 15.8L10.5 10.5L15.8 8.2Z" />
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <main className="new-welcome">
      {/* BACKGROUND */}

      <div
        className="new-background-photo"
        aria-hidden="true"
      />

      <div
        className="new-background-overlay"
        aria-hidden="true"
      />

      {/* HEADER */}

      <header className="new-header">
        <div className="new-brand">
          <span className="new-brand-mark">
            ✦
          </span>

          <span>
            Moodly
          </span>
        </div>

        <div className="new-ai-label">
          AI PLANNER
        </div>
      </header>

      {/* HERO */}

      <section className="new-hero">
        <div className="new-hero-copy">
          <span className="new-eyebrow">
            PLANS MADE AROUND YOU
          </span>

          <h1>
            What feels
            <br />
            right <em>today?</em>
          </h1>

          <p>
            Tell us your mood and Moodly will shape
            the perfect plan around your energy,
            time and budget.
          </p>
        </div>
      </section>

      {/* CAROUSEL */}

      <section
        className="physical-carousel"
        aria-label={`${mood.name} inspiration`}
      >
        <div className="physical-carousel-stage">
          {carouselPhotos.map((photo, index) => {
            const positionClass =
              getPositionClass(index);

            const isVisible =
              Math.abs(
                getRelativePosition(index)
              ) <= 2;

            return (
              <button
                key={photo.id}
                type="button"
                className={`physical-photo ${positionClass}`}
                onClick={() =>
                  handlePhotoClick(index)
                }
                aria-label={`Select ${
                  moods[photo.moodIndex].name
                }`}
                tabIndex={isVisible ? 0 : -1}
              >
                <img
                  src={photo.src}
                  alt=""
                  onError={(event) =>
                    handleImageError(event, photo.id)
                  }
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* INDICATOR */}

      <div
        className="new-gallery-indicator"
        aria-hidden="true"
      >
        {moods.map((item, index) => (
          <span
            key={item.id}
            className={
              index === activeMood
                ? 'active'
                : ''
            }
          />
        ))}
      </div>

      {/* MOOD SECTION */}

      <section className="new-mood-section">
        <div className="new-section-title">
          <span>
            How are you feeling?
          </span>

          <span className="new-step">
            01
          </span>
        </div>

        <div className="new-moods">
          {moods.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={
                index === activeMood
                  ? 'new-mood active'
                  : 'new-mood'
              }
              onClick={() =>
                handleMoodClick(index)
              }
            >
              <span className="new-mood-icon">
                {getMoodIcon(item.id)}
              </span>

              <span className="new-mood-name">
                {item.name}
              </span>
            </button>
          ))}
        </div>

        {/* Hidden but keeps space */}

        <div
          className="new-mood-message"
          aria-hidden="true"
        >
          <span className="new-message-star">
            ✦
          </span>

          <p>
            {mood.message}
          </p>
        </div>
      </section>

      {/* ACTIONS */}

      <footer className="new-actions">
        <button
          type="button"
          className="new-start-button"
          onClick={onGetStarted}
        >
          <span>
            Start planning
          </span>

          <span className="new-start-arrow">
            →
          </span>
        </button>

        <button
          type="button"
          className="new-login"
          onClick={onLogin}
        >
          Already have an account?

          <strong>
            {' '}Log in
          </strong>
        </button>
      </footer>
    </main>
  );
}
