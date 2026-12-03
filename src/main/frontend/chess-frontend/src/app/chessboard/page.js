"use client"

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation';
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

const reverse_initial_board = [
    [pieces_dict.white_tower, pieces_dict.white_horse, pieces_dict.white_bishop, pieces_dict.white_queen, pieces_dict.white_king, pieces_dict.white_bishop, pieces_dict.white_horse, pieces_dict.white_tower],
    [pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn],
    [pieces_dict.black_tower, pieces_dict.black_horse, pieces_dict.black_bishop, pieces_dict.black_queen, pieces_dict.black_king, pieces_dict.black_bishop, pieces_dict.black_horse, pieces_dict.black_tower],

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

function Board({recordHook, record}) {
    const [socket, setSocket] = useState(null);
    const [color, setColor] = useState(null);
    const [turn, setTurn] = useState("white");
    const [board, setBoard] = useState(initial_board)
    const [validMoves, setValidMoves] = useState([])
    const [selectedPos, setSelectedPos] = useState(null)
    const [gameReady, setGameReady] = useState(false);
    const searchParams = useSearchParams()

    const toCanonical = (r, c) => (color === "black" ? [7 - r, 7 - c] : [r, c])

    useEffect(() => {
        const roomId = searchParams.get("room")

        const ws = new WebSocket(`ws://${window.location.host}/ws/room/${roomId}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data)
            if(data.type === "ASSIGN_COLOR") {
                setColor(data.color)
            } else if (data.type === "ROOM_STATUS") {
                setGameReady(data.ready)
            } else if (data.type === "MOVE") {
                const { from, to } = data;
                recordHook(prev => [...prev, {to, color: data.color, type: data.piece}])
                setBoard(prevBoard => {
                    const nextBoard = prevBoard.map(r => [...r]);
                    nextBoard[to[0]][to[1]] = nextBoard[from[0]][from[1]];
                    nextBoard[from[0]][from[1]] = null;
                    return nextBoard;
                });
                setTurn(prev => prev === "white" ? "black" : "white");
            }
        }

        ws.onclose = () => {
            console.log("WS closed")
        }

        setSocket(ws);
        return () => ws.close();
    }, [])

    const isHighlighted = (r, c) => validMoves.some(([mr, mc]) => mr === r && mc === c)

    function handleCellClick(row, col) {
        if(!gameReady) {
            return
        }

        if (selectedPos && isHighlighted(row, col)) {
            const [fromRow, fromCol] = selectedPos
            const movingPiece = board[fromRow][fromCol]

            const nextBoard = board.map((r) => [...r])
            nextBoard[row][col] = movingPiece
            nextBoard[fromRow][fromCol] = null

            socket.send(JSON.stringify({
                type: "MOVE",
                from: selectedPos,
                to: [row, col],
                color: color,
                piece: movingPiece.type
            }));

            setSelectedPos(null)
            setValidMoves([])
            return
        }

        if (selectedPos && selectedPos[0] === row && selectedPos[1] === col) {
            setSelectedPos(null)
            setValidMoves([])
            return
        }

        if (board[row][col] !== null && board[row][col].color === color && turn === color) {
            setSelectedPos([row, col])
            setValidMoves(getValidMoves(board, row, col))
        } else {
            setSelectedPos(null)
            setValidMoves([])
        }
    }

    const visualRows = [0, 1, 2, 3, 4, 5, 6, 7]
    const visualCols = [0, 1, 2, 3, 4, 5, 6, 7]

    return (
        <table className="chess-board">
            <tbody>
            {visualRows.map((vRow) => (
                <tr key={vRow}>
                    {visualCols.map((vCol) => {
                        const [rIdx, cIdx] = toCanonical(vRow, vCol)
                        const piece = board[rIdx][cIdx]

                        const baseColor = (vRow + vCol) % 2 === 0 ? "light" : "dark"
                        const highlightClass = isHighlighted(rIdx, cIdx) ? "valid-move" : ""
                        const selectedClass = selectedPos?.[0] === rIdx && selectedPos?.[1] === cIdx ? "selected" : ""

                        const rowLabel = color === "black" ? vRow + 1 : 8 - vRow
                        const colLabel = ["a", "b", "c", "d", "e", "f", "g", "h"][color === "black" ? 7 - vCol : vCol]

                        return (
                            <td
                                key={`${vRow}-${vCol}`}
                                className={`${baseColor} ${highlightClass} ${selectedClass} relative`}
                                onClick={() => handleCellClick(rIdx, cIdx)}
                            >
                                {piece !== null ? (
                                    <img
                                        src={piece.path}
                                        alt={piece.type}
                                    />
                                ) : <div className="w-[48px] h-[48px]"></div>}
                                {vCol === 0 ? <p className="absolute top-[calc(100%-8px)] right-[calc(100%+4px)] text-[16px]">{rowLabel}</p> : null}
                                {vRow === 7 ? <p className="absolute top-[calc(100%+8px+2px)] left-[calc(100%-16px)] text-[16px]">{colLabel}</p> : null}
                            </td>
                        )
                    })}
                </tr>
            ))}
            </tbody>
        </table>
    )
}

function MatchRecord({ record }) {
    const searchParams = useSearchParams()

    const owner = searchParams.get("owner")

    return (
        <div>
            <h1 className="text-center">{owner}'s Match</h1>
            <div className="grid grid-cols-2">
                {record.map((e, index) => {
                    const [r, c] = e.to
                    const notation = `${e.type[0].toUpperCase()}${["a", "b", "c", "d", "e", "f", "g", "h"][c]}${8 - r}`
                    return <p key={index}>{notation}</p>
                })}
            </div>
        </div>
    )
}

export default function Home() {
    const [moveRecord, setMoveRecord] = useState([])

    return (
        <div className="flex flex-row min-h-screen justify-center items-center gap-2">
            <fieldset className="w-[25vw] h-[25vw] min-w-[450px] min-h-[450px] z-1 border-2 flex flex-row justify-center items-center">
                <legend>Chessboard</legend>
                <div className="">
                    <Suspense fallback={<div className="w-[450px] h-[450px] flex items-center justify-center">Loading board...</div>}>
                        <Board recordHook={setMoveRecord} record={moveRecord}/>
                    </Suspense>
                </div>
            </fieldset>
            <fieldset className="w-[15vw] h-[25vw] min-w-[200px] min-h-[450px] border-2">
                <legend>Match</legend>
                <Suspense fallback={<div className="w-[450px] h-[450px] flex items-center justify-center">Loading board...</div>}>
                    <MatchRecord record={moveRecord}></MatchRecord>
                </Suspense>
            </fieldset>
        </div>
    )
}