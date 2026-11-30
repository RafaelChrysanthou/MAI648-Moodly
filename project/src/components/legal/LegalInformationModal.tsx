import React from 'react';

export type LegalDocument = 'terms' | 'privacy';

export function LegalInformationModal({
  document,
  onClose,
}: {
  document: LegalDocument;
  onClose: () => void;
}) {
  const isTerms = document === 'terms';

  return (
    <div
      className="legal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-title"
    >
      <button
        type="button"
        className="legal-overlay-dismiss"
        onClick={onClose}
        aria-label="Close legal information"
      />
      <section className="legal-sheet">
        <header className="legal-header">
          <div>
            <span>MOODLY · PROTOTYPE</span>
            <h2 id="legal-title">
              {isTerms ? 'Terms & Conditions' : 'Privacy Policy'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </header>

        <div className="legal-content">
          {isTerms ? <TermsContent /> : <PrivacyContent />}
        </div>

        <button type="button" className="legal-close-action" onClick={onClose}>
          Back
        </button>
      </section>
    </div>
  );
}

function TermsContent() {
  return (
    <>
      <p>
        These concise terms describe how the Moodly prototype is intended to
        be used.
      </p>
      <LegalSection title="Using Moodly">
        Moodly helps you explore activity ideas based on the context and
        preferences you choose. Please use the prototype lawfully and avoid
        interfering with another person's account or experience.
      </LegalSection>
      <LegalSection title="Account responsibility">
        You are responsible for the information entered into your account and
        for keeping access to your sign-in details private.
      </LegalSection>
      <LegalSection title="Activity recommendations">
        Recommendations are prototype suggestions, not guarantees of
        availability, price, suitability, safety, opening hours, or venue
        information.
      </LegalSection>
      <LegalSection title="Your choices and responsibility">
        You remain responsible for deciding whether an activity is
        appropriate for you and anyone joining you. Consider your own
        circumstances, budget, health, safety, travel, and local conditions
        before making a plan.
      </LegalSection>
      <LegalSection title="Changes to the service">
        Moodly is an evolving prototype. Features, recommendations, and these
        terms may change as the experience develops.
      </LegalSection>
    </>
  );
}

function PrivacyContent() {
  return (
    <>
      <p>
        This policy explains how information is used inside the current
        Moodly prototype.
      </p>
      <LegalSection title="Account information">
        Moodly uses the name, email, and sign-in information you provide to
        create and access your local prototype account.
      </LegalSection>
      <LegalSection title="Plans and personalization">
        The plans you choose, ideas you save, plan history, explicit
        preferences, and feedback can be used to make later recommendations
        more relevant.
      </LegalSection>
      <LegalSection title="Interaction-based learning">
        Personalization is based on the interactions you actually make in
        Moodly. A single save is not treated as the same signal as loving or
        choosing a plan, and today's planning choices remain important.
      </LegalSection>
      <LegalSection title="Your control">
        You decide what to save, which plans to choose, what feedback to
        share, and which explicit interests to select. Available Saved,
        History, feedback, and preference controls update the information
        Moodly uses.
      </LegalSection>
      <LegalSection title="Prototype storage">
        Account and Moodly activity data for this prototype are stored in
        this browser and associated with your local account. The prototype
        does not send this data to an external AI service.
      </LegalSection>
    </>
  );
}

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3>{title}</h3>
      <p>{children}</p>
    </section>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}
