import React, { memo } from 'react';
import { CellType, GridCellData } from '../types';

interface CellProps {
  data: GridCellData;
  onMouseDown: (r: number, c: number) => void;
  onMouseEnter: (r: number, c: number) => void;
  onMouseUp: () => void;
  cellSize: number;
}

const Cell: React.FC<CellProps> = ({ data, onMouseDown, onMouseEnter, onMouseUp, cellSize }) => {
  const { row, col, type, isVisitedBFS, isVisitedDFS, isPathBFS, isPathDFS, lastVisitedBy } = data;

  let bgColor = 'bg-gray-50 border-gray-100'; 
  let content = null;
  let borderColor = 'border-gray-200';
  let zIndex = 'z-0';
  let scale = '';
  let shadow = '';

  if (type === CellType.WALL) {
    bgColor = 'bg-gray-900'; 
    borderColor = 'border-gray-800';
  } else if (type === CellType.START) {
    bgColor = 'bg-green-100';
    borderColor = 'border-green-400';
    content = '🚩';
  } else if (type === CellType.END) {
    bgColor = 'bg-purple-100';
    borderColor = 'border-purple-400';
    content = '🏁';
  } else {
    if (isPathBFS) {
      bgColor = 'bg-blue-600'; 
      borderColor = 'border-blue-700';
      scale = 'scale-105';
      shadow = 'shadow-md shadow-blue-500/50';
      zIndex = 'z-20';
    } else if (isPathDFS) {
      bgColor = 'bg-red-600';
      borderColor = 'border-red-700';
      scale = 'scale-105';
      shadow = 'shadow-md shadow-red-500/50';
      zIndex = 'z-20';
    } 
    else if (isVisitedBFS || isVisitedDFS) {
      if (lastVisitedBy === 'BFS') {
        bgColor = 'bg-cyan-300';
        borderColor = 'border-cyan-400';
      } else if (lastVisitedBy === 'DFS') {
        bgColor = 'bg-rose-300';
        borderColor = 'border-rose-400';
      }
    }
  }

  return (
    <div
      className={`border box-border select-none flex items-center justify-center text-sm cursor-pointer transition-colors duration-200 ${bgColor} ${borderColor} ${scale} ${shadow} ${zIndex}`}
      style={{ width: cellSize, height: cellSize }}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown(row, col);
      }}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={onMouseUp}
    >
      {content}
    </div>
  );
};

export default memo(Cell, (prev, next) => {
  return (
    prev.data.type === next.data.type &&
    prev.data.isVisitedBFS === next.data.isVisitedBFS &&
    prev.data.isVisitedDFS === next.data.isVisitedDFS &&
    prev.data.isPathBFS === next.data.isPathBFS &&
    prev.data.isPathDFS === next.data.isPathDFS &&
    prev.data.lastVisitedBy === next.data.lastVisitedBy
  );
});