import React, { useState } from "react"
import { BackButton } from "../components/ui/BackButton"
import type { HomeMood } from "./HomeScreen"

interface MoodSelectionScreenProps {
  initialMood?: HomeMood
  onBack: () => void
  onContinue: (mood: HomeMood) => void
}

const options: {
  id: HomeMood
  title: string
  description: string
  image: string
}[] = [
  {
    id: "calm",
    title: "Calm",
    description: "Slow down & recharge",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900&q=85",
  },
  {
    id: "cozy",
    title: "Cozy",
    description: "Comfort in the little things",
    image:
      "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=900&q=85",
  },
  {
    id: "social",
    title: "Social",
    description: "Make memories together",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=85",
  },
  {
    id: "explore",
    title: "Explore",
    description: "Discover something new",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=85",
  },
]

export function MoodSelectionScreen({
  initialMood,
  onBack,
  onContinue,
}: MoodSelectionScreenProps) {
  const [selected, setSelected] = useState<HomeMood | null>(initialMood ?? null)
  return (
    <main className="moodly-selection-screen">
      <div className="moodly-selection-glow" aria-hidden="true" />
      <div className="moodly-selection-scroll">
        <header className="moodly-selection-header">
          <div className="mood-header-back">
            <BackButton onClick={onBack} />
          </div>
          <div className="mood-header-logo">
            <span>✦ Moodly</span>
          </div>
          <div className="mood-header-logo">
            <span className="moodly-selection-step">01 / 03</span>
          </div>
          
          
          
        </header>
        <div className="moodly-selection-intro">
          <span className="moodly-selection-eyebrow">A MOMENT FOR YOU</span>
          <h1>
            How are you feeling <em>today?</em>
          </h1>
          <p>Choose the mood that feels most like you right now.</p>
        </div>
        <div
          className="moodly-selection-grid"
          role="group"
          aria-label="Select your mood"
        >
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected === option.id}
              className={
                "moodly-selection-card" +
                (selected === option.id ? " is-selected" : "")
              }
              onClick={() => setSelected(option.id)}
            >
              <img src={option.image} alt="" loading="lazy" />
              <span className="moodly-selection-shade" />
              <span className="moodly-selection-check" aria-hidden="true">
                {selected === option.id ? "✓" : "+"}
              </span>
              <span className="moodly-selection-card-copy">
                <strong>{option.title}</strong>
                <small>{option.description}</small>
              </span>
            </button>
          ))}
        </div>
        <p className="moodly-selection-note">
          No wrong answers. Your mood can change anytime.
        </p>
        <button
          className="moodly-selection-continue"
          type="button"
          disabled={!selected}
          onClick={() => selected && onContinue(selected)}
        >
          Continue to preferences <span aria-hidden="true">→</span>
        </button>
      </div>
    </main>
  )
}
