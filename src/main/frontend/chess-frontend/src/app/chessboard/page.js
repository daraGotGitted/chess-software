"use client"

import { useState, useEffect, useRef, Suspense } from 'react'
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

const createInitialBoard = () => [
    [pieces_dict.black_tower, pieces_dict.black_horse, pieces_dict.black_bishop, pieces_dict.black_queen, pieces_dict.black_king, pieces_dict.black_bishop, pieces_dict.black_horse, pieces_dict.black_tower],
    [pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn, pieces_dict.black_pawn],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn, pieces_dict.white_pawn],
    [pieces_dict.white_tower, pieces_dict.white_horse, pieces_dict.white_bishop, pieces_dict.white_queen, pieces_dict.white_king, pieces_dict.white_bishop, pieces_dict.white_horse, pieces_dict.white_tower],
]

const isInside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8

function cloneBoardWithMove(board, from, to) {
    const [fromRow, fromCol] = from
    const [toRow, toCol] = to
    const nextBoard = board.map(r => [...r])
    const pieceToMove = nextBoard[fromRow][fromCol]
    if (!pieceToMove) return nextBoard
    nextBoard[toRow][toCol] = pieceToMove
    nextBoard[fromRow][fromCol] = null
    return nextBoard
}

function findKing(board, color) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const p = board[r][c]
            if (p && p.type === "king" && p.color === color) {
                return [r, c]
            }
        }
    }
    return null
}

function isSquareAttacked(board, targetRow, targetCol, byColor) {
    const pawnDir = byColor === "white" ? -1 : 1
    for (const dc of [-1, 1]) {
        const pr = targetRow - pawnDir
        const pc = targetCol - dc
        if (isInside(pr, pc)) {
            const p = board[pr][pc]
            if (p && p.color === byColor && p.type === "pawn") {
                return true
            }
        }
    }

    const jumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
    for (const [dr, dc] of jumps) {
        const r = targetRow + dr
        const c = targetCol + dc
        if (isInside(r, c)) {
            const p = board[r][c]
            if (p && p.color === byColor && p.type === "horse") {
                return true
            }
        }
    }

    const steps = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
    for (const [dr, dc] of steps) {
        const r = targetRow + dr
        const c = targetCol + dc
        if (isInside(r, c)) {
            const p = board[r][c]
            if (p && p.color === byColor && p.type === "king") {
                return true
            }
        }
    }

    const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]]
    for (const [dr, dc] of straightDirs) {
        let r = targetRow + dr
        let c = targetCol + dc
        while (isInside(r, c)) {
            const p = board[r][c]
            if (p !== null) {
                if (p.color === byColor && (p.type === "tower" || p.type === "queen")) {
                    return true
                }
                break
            }
            r += dr
            c += dc
        }
    }

    const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    for (const [dr, dc] of diagDirs) {
        let r = targetRow + dr
        let c = targetCol + dc
        while (isInside(r, c)) {
            const p = board[r][c]
            if (p !== null) {
                if (p.color === byColor && (p.type === "bishop" || p.type === "queen")) {
                    return true
                }
                break
            }
            r += dr
            c += dc
        }
    }

    return false
}

function isKingInCheck(board, kingColor) {
    const kingPos = findKing(board, kingColor)
    if (!kingPos) return false
    const enemyColor = kingColor === "white" ? "black" : "white"
    return isSquareAttacked(board, kingPos[0], kingPos[1], enemyColor)
}

function getPseudoLegalMoves(board, row, col) {
    const piece = board[row][col]
    if (!piece) return []

    const moves = []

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

function getLegalMoves(board, row, col) {
    const piece = board[row][col]
    if (!piece) return []

    const pseudoMoves = getPseudoLegalMoves(board, row, col)
    return pseudoMoves.filter(([toR, toC]) => {
        const simulated = cloneBoardWithMove(board, [row, col], [toR, toC])
        return !isKingInCheck(simulated, piece.color)
    })
}

function hasAnyLegalMove(board, color) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c]
            if (piece && piece.color === color) {
                if (getLegalMoves(board, r, c).length > 0) {
                    return true
                }
            }
        }
    }
    return false
}

function evaluateBoardStatus(board, activeTurn) {
    const inCheck = isKingInCheck(board, activeTurn)
    const canMove = hasAnyLegalMove(board, activeTurn)

    if (!canMove) {
        if (inCheck) {
            const winner = activeTurn === "white" ? "black" : "white"

            return { status: "checkmate", winner, checkedColor: activeTurn }
        }
    }

    if (inCheck) {º
        return { status: "check", winner: null, checkedColor: activeTurn }
    }

    return { status: "playing", winner: null, checkedColor: null }
}

function Board({ recordHook, gameStatus, setGameStatus }) {
    const [socket, setSocket] = useState(null);
    const [color, setColor] = useState(null);
    const [turn, setTurn] = useState("white");
    const [board, setBoard] = useState(createInitialBoard)
    const [validMoves, setValidMoves] = useState([])
    const [selectedPos, setSelectedPos] = useState(null)
    const [gameReady, setGameReady] = useState(false);
    const searchParams = useSearchParams()

    const boardRef = useRef(board)
    boardRef.current = board

    const turnRef = useRef(turn)
    turnRef.current = turn

    const toCanonical = (r, c) => (color === "black" ? [7 - r, 7 - c] : [r, c])

    useEffect(() => {
        const roomId = searchParams.get("room")
        if (!roomId) return

        const ws = new WebSocket(`ws://${window.location.host}/ws/room/${roomId}`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data)
            if (data.type === "ASSIGN_COLOR") {
                setColor(data.color)
            } else if (data.type === "ROOM_STATUS") {
                setGameReady(data.ready)
            } else if (data.type === "MOVE") {
                const { from, to } = data;
                const currentBoard = boardRef.current
                const nextBoard = cloneBoardWithMove(currentBoard, from, to)
                const nextTurn = turnRef.current === "white" ? "black" : "white"

                setBoard(nextBoard)
                setTurn(nextTurn)
                setSelectedPos(null)
                setValidMoves([])
                recordHook(prev => [...prev, { to, color: data.color, type: data.piece }])
                setGameStatus(evaluateBoardStatus(nextBoard, nextTurn))
            }
        }

        ws.onclose = () => {
            console.log("WS closed")
        }

        setSocket(ws);
        return () => ws.close();
    }, [searchParams, recordHook, setGameStatus])

    const isHighlighted = (r, c) => validMoves.some(([mr, mc]) => mr === r && mc === c)

    function handleCellClick(row, col) {
        if (!gameReady || !socket || socket.readyState !== WebSocket.OPEN) {
            return
        }
        if (gameStatus.status === "checkmate") {
            return
        }

        if (selectedPos && isHighlighted(row, col)) {
            const [fromRow, fromCol] = selectedPos
            const movingPiece = board[fromRow][fromCol]
            if (!movingPiece) return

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
            setValidMoves(getLegalMoves(board, row, col))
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
                        const isCheckedKing =
                            piece?.type === "king" &&
                            piece?.color === gameStatus.checkedColor &&
                            (gameStatus.status === "check" || gameStatus.status === "checkmate")
                        const checkClass = isCheckedKing ? "in-check" : ""

                        const rowLabel = color === "black" ? vRow + 1 : 8 - vRow
                        const colLabel = ["a", "b", "c", "d", "e", "f", "g", "h"][color === "black" ? 7 - vCol : vCol]

                        return (
                            <td
                                key={`${vRow}-${vCol}`}
                                className={`${baseColor} ${highlightClass} ${selectedClass} ${checkClass} relative`}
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

function MatchRecord({ record, gameStatus }) {
    const searchParams = useSearchParams();
    const owner = searchParams.get("owner");

    const formatMove = (move) => {
        const [r, c] = move.to;
        const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
        return `${move.type[0].toUpperCase()}${files[c]}${8 - r}`;
    };

    const rows = [];
    for (let i = 0; i < record.length; i += 2) {
        rows.push(record.slice(i, i + 2));
    }

    return (
        <div className="flex flex-col gap-2 h-full min-h-0 w-full p-2">
            <h1 className="text-center shrink-0">{owner}&apos;s match</h1>
            <div className="flex-1 min-h-0 w-full overflow-y-auto">
                <table className="border border-collapse w-[75%] mx-auto">
                    <tbody>
                    {rows.map((pair, rowIndex) => (
                        <tr key={rowIndex}>
                            {pair.map((move, colIndex) => (
                                <td key={colIndex} className="border px-4 py-1 text-center">
                                    {formatMove(move)}
                                </td>
                            ))}
                            {pair.length === 1 && <td className="border px-4 py-1 text-center" />}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function SaveOnCheckMate({gameStatus}) {
    const searchParams = useSearchParams()

    useEffect(() => {
        if(gameStatus.status !== "checkmate") return

        const owner = searchParams.get("owner")
        const user = searchParams.get("user")
        const roomId = searchParams.get("room")


        if(owner !== user) {
            fetch(`api/save?room=${roomId}&owner=${owner}&user=${user}&winner=${gameStatus.winner}`, {method:"post"})
        }
    }, [gameStatus.status])

    return null
}

export default function Home() {
    const [moveRecord, setMoveRecord] = useState([])
    const [gameStatus, setGameStatus] = useState({
        status: "playing",
        winner: null,
        checkedColor: null
    })

    return (
        <div className="flex flex-col min-h-screen justify-center items-center">
            <div className="flex flex-row min-h-screen justify-center items-center gap-2">
                <fieldset className="w-[25vw] h-[26vw] min-w-[450px] min-h-[450px] z-1 border-2 flex flex-row justify-center items-center">
                    <legend>Chessboard</legend>
                    <div className="">
                        <Suspense fallback={<div className="w-[450px] h-[450px] flex items-center justify-center">Loading board...</div>}>
                            <Board
                                recordHook={setMoveRecord}
                                gameStatus={gameStatus}
                                setGameStatus={setGameStatus}
                            />
                        </Suspense>
                    </div>
                </fieldset>
                <div className="flex flex-col items-center h-[26vw] min-h-[450px]">
                    <fieldset className="w-[15vw] h-[13vw] min-h-[225px] min-w-[225px] border-2 flex flex-col overflow-hidden">
                        <legend>Match</legend>
                        <Suspense fallback={<div className="w-full h-full flex items-center justify-center">Loading match...</div>}>
                            <MatchRecord record={moveRecord} gameStatus={gameStatus} />
                        </Suspense>
                        {
                            gameStatus.status !== "playing" ?
                                <h1 className={`text-center my-2 ${gameStatus.winner === "white" ? "text-white" : "text-black"}`}>{gameStatus.status}</h1> :
                                null
                        }
                    </fieldset>
                </div>
            </div>
            <Suspense>
                <SaveOnCheckMate gameStatus={gameStatus}/>
            </Suspense>
        </div>
    )
}