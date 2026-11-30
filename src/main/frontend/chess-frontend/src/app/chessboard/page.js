"use client"

import { useState } from 'react'
import './page.css'

class Piece {
    constructor(type, path, color) {
        this.type = type
        this.path = path
        this.color = color
    }
}

const pieces_dict = {
    "black_pawn": new Piece("pawn", "pieces/pawn_black.png", "black"),
    "white_pawn": new Piece("pawn", "pieces/pawn_white.png", "white"),
    "black_bishop": new Piece("bishop", "pieces/bishop_black.png", "black"),
    "white_bishop": new Piece("bishop", "pieces/bishop_white.png", "white"),
    "black_horse": new Piece("horse", "pieces/horse_black.png", "black"),
    "white_horse": new Piece("horse", "pieces/horse_white.png", "white"),
    "black_king": new Piece("king", "pieces/king_black.png", "black"),
    "white_king": new Piece("king", "pieces/king_white.png", "white"),
    "white_queen": new Piece("queen", "pieces/queen_white.png", "white"),
    "black_queen": new Piece("queen", "pieces/queen_black.png", "black"),
    "white_tower": new Piece("tower", "pieces/tower_white.png", "white"),
    "black_tower": new Piece("tower", "pieces/tower_black.png", "black")
}

const initial_board = [
    [pieces_dict.black_tower, pieces_dict.black_horse, pieces_dict.black_bishop, pieces_dict.black_queen, pieces_dict.black_king, pieces_dict.black_bishop, pieces_dict.black_horse, pieces_dict.black_tower],
    [pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn],
    [pieces_dict.white_tower, pieces_dict.white_horse, pieces_dict.white_bishop, pieces_dict.white_queen, pieces_dict.white_king, pieces_dict.white_bishop, pieces_dict.white_horse, pieces_dict.white_tower],
]

function getValidMoves(board, row, col) {
    const piece = board[row][col]
    if (!piece) return []

    const moves = []
    const isInside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8

    const addSlidingMoves = (directions) => {
        for (const [dr, dc] of directions) {
            let r = row + dr
            let c = col + dc
            while (isInside(r, c)) {
                if (board[r][c] === null) {
                    moves.push([r, c])
                } else {
                    if (board[r][c].color !== piece.color) {
                        moves.push([r, c])
                    }
                    break
                }
                r += dr
                c += dc
            }
        }
    }

    switch (piece.type) {
        case "pawn": {
            const dir = piece.color === "white" ? -1 : 1
            const startRow = piece.color === "white" ? 6 : 1

            if (isInside(row + dir, col) && board[row + dir][col] === null) {
                moves.push([row + dir, col])
                if (row === startRow && board[row + 2 * dir][col] === null) {
                    moves.push([row + 2 * dir, col])
                }
            }
            for (const dc of [-1, 1]) {
                const r = row + dir
                const c = col + dc
                if (isInside(r, c) && board[r][c] !== null && board[r][c].color !== piece.color) {
                    moves.push([r, c])
                }
            }
            break
        }
        case "tower":
            addSlidingMoves([[-1, 0], [1, 0], [0, -1], [0, 1]])
            break

        case "bishop":
            addSlidingMoves([[-1, -1], [-1, 1], [1, -1], [1, 1]])
            break

        case "queen":
            addSlidingMoves([[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]])
            break

        case "horse": {
            const jumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
            for (const [dr, dc] of jumps) {
                const r = row + dr
                const c = col + dc
                if (isInside(r, c) && (board[r][c] === null || board[r][c].color !== piece.color)) {
                    moves.push([r, c])
                }
            }
            break
        }
        case "king": {
            const steps = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
            for (const [dr, dc] of steps) {
                const r = row + dr
                const c = col + dc
                if (isInside(r, c) && (board[r][c] === null || board[r][c].color !== piece.color)) {
                    moves.push([r, c])
                }
            }
            break
        }
    }

    return moves
}

function Board() {
    const [board, setBoard] = useState(initial_board)
    const [validMoves, setValidMoves] = useState([])
    const [selectedPos, setSelectedPos] = useState(null)

    const isHighlighted = (r, c) => validMoves.some(([mr, mc]) => mr === r && mc === c)

    function handleCellClick(row, col) {
        if (selectedPos && isHighlighted(row, col)) {
            const [fromRow, fromCol] = selectedPos
            const movingPiece = board[fromRow][fromCol]

            const nextBoard = board.map((r) => [...r])
            nextBoard[row][col] = movingPiece
            nextBoard[fromRow][fromCol] = null

            setBoard(nextBoard)
            setSelectedPos(null)
            setValidMoves([])
            return
        }

        if (selectedPos && selectedPos[0] === row && selectedPos[1] === col) {
            setSelectedPos(null)
            setValidMoves([])
            return
        }

        if (board[row][col] !== null && board[row][col].color === "white") {
            setSelectedPos([row, col])
            setValidMoves(getValidMoves(board, row, col))
        } else {
            setSelectedPos(null)
            setValidMoves([])
        }
    }

    return (
        <table className="chess-board">
            <tbody>
            {board.map((rowPieces, rIdx) => (
                <tr key={rIdx + 1}>
                    {rowPieces.map((piece, cIdx) => {
                        const baseColor = (rIdx + cIdx) % 2 === 0 ? "light" : "dark"
                        const highlightClass = isHighlighted(rIdx, cIdx) ? "valid-move" : ""
                        const selectedClass = selectedPos?.[0] === rIdx && selectedPos?.[1] === cIdx ? "selected" : ""

                        return (
                            <td
                                key={`${rIdx}-${cIdx}`}
                                className={`${baseColor} ${highlightClass} ${selectedClass} relative`}
                                onClick={() => handleCellClick(rIdx, cIdx)}
                            >
                                {piece !== null ? (
                                    <img
                                        src={piece.path}
                                        alt={piece.type}
                                    />
                                ) : <div className="w-[48px] h-[48px]"></div>}
                                {cIdx == 0 ? <p className="absolute top-[calc(100%-8px)] right-[calc(100%+4px)] text-[16px]">{rIdx + 1}</p> : null}
                                {rIdx == 7 ? <p className="absolute top-[calc(100%+8px+2px)] left-[calc(100%-16px)] text-[16px]">
                                    {["a","b","c","d","e","f","g","h"][cIdx]}
                                </p> : null}
                            </td>
                        )
                    })}
                </tr>
            ))}
            </tbody>
        </table>
    )
}

export default function Home() {
    return (
        <div className="flex flex-row min-h-screen justify-center items-center gap-2">
            <fieldset className="w-[25vw] h-[25vw] min-w-[450px] min-h-[450px] z-1 border-2 flex flex-row justify-center items-center">
                <legend>Chessboard</legend>
                <div className="">
                    <Board />
                </div>
            </fieldset>
            <fieldset className="w-[15vw] h-[25vw] min-w-[200px] min-h-[450px] border-2">
                <legend>Match</legend>
            </fieldset>
        </div>
    )
}