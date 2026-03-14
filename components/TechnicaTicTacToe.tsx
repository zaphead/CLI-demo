"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./TechnicaTicTacToe.module.css";

type Player = "X" | "O";
type Cell = Player | null;

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const SECTORS = [
  "A-01",
  "A-02",
  "A-03",
  "B-01",
  "B-02",
  "B-03",
  "C-01",
  "C-02",
  "C-03",
];

const INITIAL_LOG = [
  "Grid online. Pilot X receives launch priority.",
  "Sync lattice is stable. Awaiting the first command.",
];

function calculateWinner(board: Cell[]) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }

  return null;
}

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");

  return `${minutes}:${seconds}`;
}

export function TechnicaTicTacToe() {
  const [board, setBoard] = useState<Cell[]>(() => Array(9).fill(null));
  const [nextPlayer, setNextPlayer] = useState<Player>("X");
  const [startingPlayer, setStartingPlayer] = useState<Player>("X");
  const [round, setRound] = useState(1);
  const [score, setScore] = useState({ X: 0, O: 0, draws: 0 });
  const [eventLog, setEventLog] = useState(() => [...INITIAL_LOG]);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUptime((current) => current + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const outcome = useMemo(() => calculateWinner(board), [board]);
  const boardFull = board.every(Boolean);
  const isDraw = !outcome && boardFull;
  const filledCells = board.filter(Boolean).length;
  const integrity = Math.max(63, 100 - filledCells * 5 - (outcome ? 8 : 0) - (isDraw ? 4 : 0));
  const phaseLabel = outcome
    ? `Victory vector confirmed for ${outcome.winner}.`
    : isDraw
      ? "Grid reached neutral lock."
      : `Awaiting ${nextPlayer} command input.`;

  function logEvent(message: string) {
    setEventLog((current) => [message, ...current].slice(0, 6));
  }

  function handleCellPress(index: number) {
    if (board[index] || outcome || isDraw) {
      return;
    }

    const pilot = nextPlayer;
    const updatedBoard = [...board];
    updatedBoard[index] = pilot;

    const nextOutcome = calculateWinner(updatedBoard);
    const neutralLock = !nextOutcome && updatedBoard.every(Boolean);

    setBoard(updatedBoard);

    if (nextOutcome) {
      setScore((current) => ({
        ...current,
        [pilot]: current[pilot] + 1,
      }));
      logEvent(
        `Sector ${SECTORS[index]} committed. Pilot ${pilot} closed vector ${nextOutcome.line
          .map((cell) => SECTORS[cell])
          .join(" / ")}.`,
      );
      return;
    }

    if (neutralLock) {
      setScore((current) => ({
        ...current,
        draws: current.draws + 1,
      }));
      logEvent(`Sector ${SECTORS[index]} committed. Board reached parity lock.`);
      return;
    }

    const upcomingPilot = pilot === "X" ? "O" : "X";
    setNextPlayer(upcomingPilot);
    logEvent(`Sector ${SECTORS[index]} committed. Pilot ${upcomingPilot} now has tactical control.`);
  }

  function startNextRound() {
    const upcomingRound = round + 1;
    const upcomingStarter = startingPlayer === "X" ? "O" : "X";

    setRound(upcomingRound);
    setStartingPlayer(upcomingStarter);
    setNextPlayer(upcomingStarter);
    setBoard(Array(9).fill(null));
    logEvent(`Round ${upcomingRound} armed. Pilot ${upcomingStarter} now holds launch priority.`);
  }

  function resetCampaign() {
    setBoard(Array(9).fill(null));
    setNextPlayer("X");
    setStartingPlayer("X");
    setRound(1);
    setScore({ X: 0, O: 0, draws: 0 });
    setEventLog([...INITIAL_LOG]);
    setUptime(0);
  }

  return (
    <main className={styles.viewport}>
      <div className={styles.chrome} />
      <section className={styles.shell}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>TACTICAL SIMULATION / LOCAL GRID</p>
            <h1 className={styles.title}>Technica Tic Tac Toe</h1>
          </div>
          <div className={styles.headerReadout}>
            <div>
              <span className={styles.readoutLabel}>Uptime</span>
              <strong>{formatClock(uptime)}</strong>
            </div>
            <div>
              <span className={styles.readoutLabel}>Round</span>
              <strong>{round.toString().padStart(2, "0")}</strong>
            </div>
          </div>
        </header>

        <section className={styles.heroPanel}>
          <div className={styles.phaseBlock}>
            <span className={styles.phaseLabel}>Phase</span>
            <p className={styles.phaseValue} aria-live="polite">
              {phaseLabel}
            </p>
          </div>
          <div className={styles.metrics}>
            <article className={styles.metricCard}>
              <span>Integrity</span>
              <strong>{integrity}%</strong>
            </article>
            <article className={styles.metricCard}>
              <span>Occupied</span>
              <strong>
                {filledCells}/9
              </strong>
            </article>
            <article className={styles.metricCard}>
              <span>Starter</span>
              <strong>{startingPlayer}</strong>
            </article>
          </div>
        </section>

        <div className={styles.layout}>
          <section className={styles.boardPanel} aria-labelledby="board-title">
            <div className={styles.panelHeader}>
              <h2 id="board-title">Command Grid</h2>
              <span className={styles.panelCode}>MK-IV BOARD</span>
            </div>

            <div className={styles.board} role="grid" aria-label="Tic tac toe board">
              {board.map((cell, index) => {
                const winningCell = outcome?.line.includes(index) ?? false;

                return (
                  <button
                    key={SECTORS[index]}
                    type="button"
                    className={[
                      styles.cell,
                      cell === "X" ? styles.cellX : "",
                      cell === "O" ? styles.cellO : "",
                      winningCell ? styles.cellWinning : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleCellPress(index)}
                    disabled={Boolean(cell || outcome || isDraw)}
                    aria-label={`Sector ${SECTORS[index]}${cell ? ` occupied by ${cell}` : ""}`}
                    aria-disabled={Boolean(cell || outcome || isDraw)}
                  >
                    <span className={styles.sectorLabel}>{SECTORS[index]}</span>
                    <span className={styles.cellValue}>{cell ?? "•"}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.boardFooter}>
              <button type="button" className={styles.primaryButton} onClick={startNextRound}>
                {outcome || isDraw ? "Load Next Round" : "Abort Round"}
              </button>
              <button type="button" className={styles.ghostButton} onClick={resetCampaign}>
                Reset Campaign
              </button>
            </div>
          </section>

          <aside className={styles.sidebar}>
            <section className={styles.sidePanel}>
              <div className={styles.panelHeader}>
                <h2>Score Core</h2>
                <span className={styles.panelCode}>MATCH STACK</span>
              </div>
              <div className={styles.scoreGrid}>
                <div className={styles.scoreCard}>
                  <span>Pilot X</span>
                  <strong>{score.X}</strong>
                </div>
                <div className={styles.scoreCard}>
                  <span>Pilot O</span>
                  <strong>{score.O}</strong>
                </div>
                <div className={styles.scoreCard}>
                  <span>Draws</span>
                  <strong>{score.draws}</strong>
                </div>
              </div>
            </section>

            <section className={styles.sidePanel}>
              <div className={styles.panelHeader}>
                <h2>Protocol Log</h2>
                <span className={styles.panelCode}>LIVE FEED</span>
              </div>
              <ul className={styles.logList}>
                {eventLog.map((entry, index) => (
                  <li key={`${index}-${entry}`}>{entry}</li>
                ))}
              </ul>
            </section>

            <section className={styles.sidePanel}>
              <div className={styles.panelHeader}>
                <h2>Ruleset</h2>
                <span className={styles.panelCode}>LOCAL DUEL</span>
              </div>
              <div className={styles.rules}>
                <p>Two pilots share one grid and alternate commands.</p>
                <p>Claim any three-sector vector to lock the board and score the round.</p>
                <p>The launch priority alternates every round for a fair campaign.</p>
              </div>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
