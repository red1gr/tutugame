import { titleCase } from "../domain/quest";

interface Props {
  scores: Record<string, number>;
  onSelect: (name: string) => void;
}

export const Leaderboard = ({ scores, onSelect }: Props) => {
  const rows = Object.entries(scores).sort(([, a], [, b]) => b - a);

  return (
    <section>
      <h2 className="border-b-2 border-ink pb-2 font-semibold">Standings</h2>
      {rows.length === 0 ? (
        <p className="py-3 text-sm text-muted">
          Finish a mission to get on the board.
        </p>
      ) : (
        <ol>
          {rows.map(([name, points], i) => (
            <li key={name} className="border-b border-rule">
              <button
                onClick={() => onSelect(name)}
                className="flex w-full items-baseline gap-3 py-2 text-left hover:text-accent"
              >
                <span className="w-5 text-sm text-muted">{i + 1}</span>
                <span className="flex-1 truncate">{titleCase(name)}</span>
                <span className="display text-3xl tabular-nums">{points}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
