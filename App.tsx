import React, { useState, useCallback, useRef, useEffect } from 'react';
import { bfsFindPath } from './lib/bfs';
import { dfsFindPath } from './lib/dfs';
import Cell from './components/Cell';
import { GridCellData, CellType, Coordinate, AlgorithmGenerator } from './types';

const ROWS = 25;
const COLS = 40;
const CELL_SIZE = 26;
const ANIMATION_SPEED_MS = 60;

enum ControlMode {
  DRAW_WALL = 'DRAW_WALL',
  SET_START = 'SET_START',
  SET_END = 'SET_END',
}

const createInitialGrid = (): GridCellData[][] => {
  const grid: GridCellData[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: GridCellData[] = [];
    for (let c = 0; c < COLS; c++) {
      row.push({
        row: r,
        col: c,
        type: CellType.EMPTY,
        isVisitedBFS: false,
        isVisitedDFS: false,
        isPathBFS: false,
        isPathDFS: false,
        lastVisitedBy: null,
      });
    }
    grid.push(row);
  }
  return grid;
};

const App: React.FC = () => {
  const [grid, setGrid] = useState<GridCellData[][]>(createInitialGrid);
  const [mode, setMode] = useState<ControlMode>(ControlMode.DRAW_WALL);
  const [isRunning, setIsRunning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [statusText, setStatusText] = useState("Desenhe paredes, defina Início/Fim e comece a corrida!");
  const [showModal, setShowModal] = useState(false);
  
  const startPos = useRef<Coordinate | null>(null);
  const endPos = useRef<Coordinate | null>(null);
  const isMouseDown = useRef(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const bfsGen = useRef<AlgorithmGenerator | null>(null);
  const dfsGen = useRef<AlgorithmGenerator | null>(null);

  const handleClearGrid = () => {
    if (isRunning) return;
    setGrid(createInitialGrid());
    startPos.current = null;
    endPos.current = null;
    setWinner(null);
    setShowModal(false);
    setStatusText("Grid limpo. Pronto para desenhar.");
  };

  const handleRunAgain = () => {
     if (isRunning) return;
     setShowModal(false);
     setWinner(null);
     setStatusText("Pronto para nova corrida!");
     
     setGrid(prev => prev.map(row => row.map(cell => ({
         ...cell,
         isVisitedBFS: false,
         isVisitedDFS: false,
         isPathBFS: false,
         isPathDFS: false,
         lastVisitedBy: null
     }))));
  };

  const handleCellClick = useCallback((r: number, c: number) => {
    if (isRunning) return;

    setGrid((prevGrid) => {
      const newGrid = prevGrid.map((row) => row.map((cell) => ({ ...cell })));
      const cell = newGrid[r][c];

      if (mode === ControlMode.SET_START) {
        if (startPos.current) {
          newGrid[startPos.current.r][startPos.current.c].type = CellType.EMPTY;
        }
        cell.type = CellType.START;
        startPos.current = { r, c };
        if (endPos.current?.r === r && endPos.current?.c === c) endPos.current = null;
      } else if (mode === ControlMode.SET_END) {
        if (endPos.current) {
          newGrid[endPos.current.r][endPos.current.c].type = CellType.EMPTY;
        }
        cell.type = CellType.END;
        endPos.current = { r, c };
        if (startPos.current?.r === r && startPos.current?.c === c) startPos.current = null;
      } else if (mode === ControlMode.DRAW_WALL) {
        if (cell.type === CellType.WALL) {
          cell.type = CellType.EMPTY;
        } else if (cell.type === CellType.EMPTY) {
          cell.type = CellType.WALL;
        }
      }

      return newGrid;
    });
  }, [mode, isRunning]);

  const handleMouseDown = (r: number, c: number) => {
    if (isRunning) return;
    isMouseDown.current = true;
    handleCellClick(r, c);
  };

  const handleMouseEnter = (r: number, c: number) => {
    if (!isMouseDown.current || isRunning || mode !== ControlMode.DRAW_WALL) return;
    handleCellClick(r, c);
  };

  const handleMouseUp = () => {
    isMouseDown.current = false;
  };


  const startRace = () => {
    if (!startPos.current || !endPos.current) {
      setStatusText("⚠️ Defina Início (🚩) e Fim (🏁) antes de começar!");
      return;
    }
    
    setGrid((prev) => prev.map(row => row.map(cell => ({
      ...cell,
      isVisitedBFS: false,
      isVisitedDFS: false,
      isPathBFS: false,
      isPathDFS: false,
      lastVisitedBy: null
    }))));

    setWinner(null);
    setShowModal(false);
    setIsRunning(true);
    setStatusText("🚀 Corrida em andamento...");

    bfsGen.current = bfsFindPath(grid, startPos.current, endPos.current);
    dfsGen.current = dfsFindPath(grid, startPos.current, endPos.current);

    intervalRef.current = setInterval(tick, ANIMATION_SPEED_MS);
  };

  const tick = () => {
    let bfsFinished = false;
    let dfsFinished = false;
    let bfsPath: Coordinate[] | null = null;
    let dfsPath: Coordinate[] | null = null;

    const bfsNext = bfsGen.current?.next();
    if (bfsNext && bfsNext.done) {
      bfsFinished = true;
      bfsPath = bfsNext.value as Coordinate[] | null;
    }

    const dfsNext = dfsGen.current?.next();
    if (dfsNext && dfsNext.done) {
      dfsFinished = true;
      dfsPath = dfsNext.value as Coordinate[] | null;
    }

    const bfsCoord = !bfsFinished ? (bfsNext?.value as Coordinate) : null;
    const dfsCoord = !dfsFinished ? (dfsNext?.value as Coordinate) : null;

    if (bfsFinished && dfsFinished && !bfsPath && !dfsPath) {
        stopRace("Nenhum caminho encontrado.");
        return;
    }

    if (bfsPath && dfsPath) {
        stopRace("Empate!");
        drawPath(bfsPath, 'BFS');
        drawPath(dfsPath, 'DFS');
    } else if (bfsPath) {
        stopRace("🏆 BFS Venceu!");
        drawPath(bfsPath, 'BFS');
    } else if (dfsPath) {
        stopRace("🏆 DFS Venceu!");
        drawPath(dfsPath, 'DFS');
    } else {
        setGrid(prev => {
            const newGrid = prev.map(row => [...row]);
            
            if (bfsCoord) {
                newGrid[bfsCoord.r][bfsCoord.c] = { 
                    ...newGrid[bfsCoord.r][bfsCoord.c], 
                    isVisitedBFS: true,
                    lastVisitedBy: 'BFS'
                };
            }
            
            if (dfsCoord) {
                newGrid[dfsCoord.r][dfsCoord.c] = { 
                    ...newGrid[dfsCoord.r][dfsCoord.c], 
                    isVisitedDFS: true,
                    lastVisitedBy: 'DFS'
                };
            }
            return newGrid;
        });
    }
  };

  const stopRace = (resultText: string) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setStatusText(resultText);
    setWinner(resultText);
    setShowModal(true);
  };

  const drawPath = (path: Coordinate[], type: 'BFS' | 'DFS') => {
    setGrid(prev => {
        const newGrid = prev.map(row => [...row]);
        path.forEach(({ r, c }) => {
            if (type === 'BFS') newGrid[r][c].isPathBFS = true;
            else newGrid[r][c].isPathDFS = true;
        });
        return newGrid;
    });
  };

  useEffect(() => {
    return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-gray-50 text-gray-800" onMouseUp={handleMouseUp}>
      <header className="p-4 bg-white border-b border-gray-200 shadow-sm z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-red-600">
              A Grande Corrida
            </h1>
            <p className="text-sm text-gray-500 font-medium">BFS (Azul) vs DFS (Vermelho)</p>
          </div>

          <div className="bg-white px-6 py-3 rounded-full border border-gray-200 shadow-sm flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full animate-pulse ${isRunning ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span className={`font-semibold text-lg ${
                winner?.includes("BFS") ? "text-blue-600" : 
                winner?.includes("DFS") ? "text-red-600" : "text-gray-700"
            }`}>
              {statusText}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col items-center justify-center p-4 relative bg-gray-50">
        
        <div className="flex flex-wrap gap-3 mb-6 bg-white p-3 rounded-xl shadow-lg border border-gray-100">
            <button
                onClick={() => setMode(ControlMode.DRAW_WALL)}
                disabled={isRunning}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    mode === ControlMode.DRAW_WALL 
                    ? 'bg-gray-800 text-white shadow-md transform scale-105' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                🧱 Paredes
            </button>
            <button
                onClick={() => setMode(ControlMode.SET_START)}
                disabled={isRunning}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                    mode === ControlMode.SET_START 
                    ? 'bg-green-100 text-green-700 border border-green-300 shadow-md transform scale-105' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                🚩 Início
            </button>
            <button
                onClick={() => setMode(ControlMode.SET_END)}
                disabled={isRunning}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                    mode === ControlMode.SET_END 
                    ? 'bg-purple-100 text-purple-700 border border-purple-300 shadow-md transform scale-105' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                🏁 Fim
            </button>

            <div className="w-px bg-gray-300 mx-2"></div>

            <button
                onClick={startRace}
                disabled={isRunning || !startPos.current || !endPos.current}
                className={`px-8 py-2 rounded-lg text-sm font-black tracking-wider transition-all transform hover:scale-105 active:scale-95 ${
                    isRunning || !startPos.current || !endPos.current 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-500 to-red-500 text-white shadow-lg shadow-red-500/20'
                }`}
            >
                {isRunning ? 'CORRENDO...' : 'INICIAR!'}
            </button>

            <button
                onClick={handleClearGrid}
                disabled={isRunning}
                className="px-4 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
                Limpar Tudo
            </button>
        </div>

        <div className="relative shadow-xl rounded-lg overflow-hidden border-2 border-gray-300 bg-gray-50">
            <div 
                className="grid gap-[1px] bg-gray-200"
                style={{ 
                    gridTemplateColumns: `repeat(${COLS}, min-content)`,
                }}
            >
                {grid.map((row, rIndex) => (
                    row.map((cell, cIndex) => (
                        <Cell
                            key={`${rIndex}-${cIndex}`}
                            data={cell}
                            cellSize={CELL_SIZE}
                            onMouseDown={handleMouseDown}
                            onMouseEnter={handleMouseEnter}
                            onMouseUp={handleMouseUp}
                        />
                    ))
                ))}
            </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-gray-600 font-medium">
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded shadow-sm border border-gray-100">
                <span className="text-lg">🚩</span> Início
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded shadow-sm border border-gray-100">
                <span className="text-lg">🏁</span> Fim
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded shadow-sm border border-gray-100">
                <div className="w-4 h-4 bg-cyan-300 border border-cyan-400 rounded-sm"></div> BFS (Largura)
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded shadow-sm border border-gray-100">
                <div className="w-4 h-4 bg-rose-300 border border-rose-400 rounded-sm"></div> DFS (Profundidade)
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white rounded shadow-sm border border-gray-100">
                <div className="w-4 h-4 bg-gray-900 rounded-sm"></div> Parede
            </div>
        </div>
      </main>

      {showModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center border-2 border-gray-100 transform scale-100 animate-in zoom-in-95 duration-200">
                <div className="text-6xl mb-4">🏆</div>
                <h2 className="text-2xl font-black text-gray-800 mb-2">Corrida Finalizada!</h2>
                <p className="text-lg font-medium mb-8 text-gray-600">
                   Vencedor: <span className={`${winner?.includes('BFS') ? 'text-blue-600' : 'text-red-600'} font-bold`}>{winner?.replace('🏆 ', '')}</span>
                </p>
                
                <div className="flex flex-col gap-3">
                    <button 
                        onClick={handleRunAgain}
                        className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                    >
                        Correr Novamente
                    </button>
                    <button 
                        onClick={handleClearGrid}
                        className="w-full py-3 px-4 bg-white text-gray-600 font-bold rounded-xl border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all"
                    >
                        Reiniciar Tudo
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;