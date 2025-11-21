"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Share } from "@/components/share";
import { url } from "@/lib/metadata";

const GRID_SIZE = 4;
const TILE_VALUES = [2, 4];
const TILE_PROBABILITIES = [0.9, 0.1];

function getRandomTile() {
  return Math.random() < TILE_PROBABILITIES[0] ? TILE_VALUES[0] : TILE_VALUES[1];
}

function cloneBoard(board: number[][]) {
  return board.map(row => [...row]);
}

export default function Game2048() {
  const [board, setBoard] = useState<number[][]>(Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0)));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  // Initialize board with two tiles
  useEffect(() => {
    const newBoard = cloneBoard(board);
    addRandomTile(newBoard);
    addRandomTile(newBoard);
    setBoard(newBoard);
  }, []);

  function addRandomTile(b: number[][]) {
    const empty: [number, number][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (b[r][c] === 0) empty.push([r, c]);
      }
    }
    if (empty.length === 0) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    b[r][c] = getRandomTile();
  }

  function move(direction: "up" | "down" | "left" | "right") {
    if (gameOver) return;
    const newBoard = cloneBoard(board);
    let moved = false;
    let gained = 0;

    const iterate = (indices: number[]) => {
      const line = indices.map(i => newBoard[i]);
      const filtered = line.filter(v => v !== 0);
      const merged: number[] = [];
      let skip = false;
      for (let i = 0; i < filtered.length; i++) {
        if (skip) { skip = false; continue; }
        if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
          merged.push(filtered[i] * 2);
          gained += filtered[i] * 2;
          skip = true;
        } else {
          merged.push(filtered[i]);
        }
      }
      while (merged.length < GRID_SIZE) merged.push(0);
      return merged;
    };

    if (direction === "left" || direction === "right") {
      for (let r = 0; r < GRID_SIZE; r++) {
        const indices = direction === "left" ? [...Array(GRID_SIZE).keys()] : [...Array(GRID_SIZE).keys()].reverse();
        const newLine = iterate(indices);
        for (let c = 0; c < GRID_SIZE; c++) {
          if (newBoard[r][c] !== newLine[c]) moved = true;
          newBoard[r][c] = newLine[c];
        }
      }
    } else {
      for (let c = 0; c < GRID_SIZE; c++) {
        const indices = direction === "up" ? [...Array(GRID_SIZE).keys()] : [...Array(GRID_SIZE).keys()].reverse();
        const newLine = iterate(indices);
        for (let r = 0; r < GRID_SIZE; r++) {
          if (newBoard[r][c] !== newLine[r]) moved = true;
          newBoard[r][c] = newLine[r];
        }
      }
    }

    if (moved) {
      addRandomTile(newBoard);
      setBoard(newBoard);
      setScore(prev => prev + gained);
      if (newBoard.flat().includes(2048)) setWon(true);
      if (!newBoard.flat().some(v => v === 0) && !canMove(newBoard)) setGameOver(true);
    }
  }

  function canMove(b: number[][]) {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (b[r][c] === 0) return true;
        if (c + 1 < GRID_SIZE && b[r][c] === b[r][c + 1]) return true;
        if (r + 1 < GRID_SIZE && b[r][c] === b[r + 1][c]) return true;
      }
    }
    return false;
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid grid-cols-4 gap-2">
        {board.flat().map((value, idx) => (
          <div key={idx} className="flex items-center justify-center h-12 w-12 bg-gray-200 rounded">
            {value !== 0 && <span className="text-xl font-bold">{value}</span>}
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => move("up")}>↑</Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => move("left")}>←</Button>
          <Button variant="outline" onClick={() => move("down")}>↓</Button>
          <Button variant="outline" onClick={() => move("right")}>→</Button>
        </div>
      </div>
      <div className="text-lg">Score: {score}</div>
      {gameOver && (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xl font-semibold">Game Over</div>
          <Share text={`I scored ${score} in 2048! ${url}`} />
        </div>
      )}
      {won && (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xl font-semibold">You Win!</div>
          <Share text={`I scored ${score} in 2048! ${url}`} />
        </div>
      )}
    </div>
  );
}
