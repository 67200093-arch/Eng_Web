/** Takes the place of a stage that can't be opened yet. */
export function Padlock({ stage, onClick }: { stage: number; onClick: () => void }) {
  return (
    <button
      type="button"
      className="padlock"
      aria-disabled
      aria-label={`Stage ${stage}, locked`}
      onClick={onClick}
    />
  );
}
