"use client"
import { useState, useEffect } from 'react'

function RoomOpenStatus({ room }) {
    const [open, setOpen] = useState(null)

    useEffect(() => {
        let isMounted = true

        fetch(`/api/room/${room}`)
            .then(r => r.json())
            .then(j => {
                if (isMounted) setOpen(Number(j.msg) <= 1)
            })
            .catch(() => {
                if (isMounted) setOpen(false)
            })

        return () => { isMounted = false }
    }, [room])

    if (open === null) return <span>...</span>
    return open ?
        <p>&#10004;</p>
        :
        <p>&#10007;</p>
}

function Rooms({user}) {
    const [roomList, setRoomList] = useState([])
    useEffect(() => {
        const fetchRooms = () => {
            fetch("api/rooms").then(r => {
                r.json().then(j => setRoomList(j))
            })
        }
        fetchRooms()
        const intervalId = setInterval(fetchRooms, 5000)
        return () => {
            clearInterval(intervalId)
        }
    }, [])

    return (
        <table className="">
            <tbody>
            <tr className="p-4">
                <th className="px-4">Room</th>
                <th className="px-4">Opponent</th>
                <th className="px-4">Open</th>
            </tr>
            {roomList.map(e => (
                <tr  key={e.name} onClick={() => {window.open(`/chessboard?room=${e.name}&user=${user}&owner=${e.owner}`)}}>
                    <td className="px-4 text-center">{e.name}</td>
                    <td className="px-4 text-center">{e.owner}</td>
                    <td className="px-4 text-center"><RoomOpenStatus room={e.name}></RoomOpenStatus></td>
                </tr>
            ))}
            </tbody>
        </table>
    )
}

function CreateRoom({snr, user}) {
    const [content, setContent] = useState("")

    function handleClick() {
        fetch(`/api/rooms?room=${content}&owner=${user}&user=${user}`, {"method":"post"})
        snr(false)
        window.open(`/chessboard?room=${content}&owner=${user}&user=${user}`)
    }

    return (
        <div className="flex flex-col gap-1 w-64">
            <input
                type="text"
                placeholder="Room name"
                className="w-full"
                onChange={(e) => { setContent(e.target.value); }}
            />
            <div className="flex flex-row gap-1 w-full">
                <button type="button" className="flex-1 w-[5vw] hover:border-white hover:text-white hover:cursor-pointer hover:animate-pulse transition-all" onClick={handleClick}>
                    Create Room
                </button>
                <button type="button" className="flex-1 w-[5vw] hover:border-white hover:text-white hover:cursor-pointer hover:animate-pulse transition-all" onClick={() => snr(false)}>
                    Cancel
                </button>
            </div>
        </div>
    )
}

function UserRequest({su}) {
    const [content, setContent] = useState("")
    return (
        <div className="h-full flex flex-col justify-center items-center gap-2">
            <input type=""
                   placeholder="Username"
                   onChange={(e) => {setContent(e.target.value)
            }}/>
            <button onClick={() => {su(content)}} className="w-[5vw] hover:w-[6vw] hover:cursor-pointer hover:animate-pulse transition-all">Enter</button>
        </div>
    )
}

function RoomList({u}) {
    const [newRoom, setNewRoom] = useState(false);

    return (
        <div className="h-full flex flex-col gap-4">
            <div>
                <Rooms user={u}></Rooms>
            </div>
            <div className="h-full flex flex-col gap-4">
                <button onClick={() => {setNewRoom(true)}} className="w-full hover:border-white hover:text-white hover:cursor-pointer hover:animate-pulse transition-all">New room</button>
                {newRoom ? <CreateRoom snr={setNewRoom} user={u}></CreateRoom> : null}
            </div>
        </div>
    )
}

export default function Home() {
    const [user, setUser] = useState("")
    return (
        <div className="relative h-screen w-full overflow-hidden">
            <div className="relative z-10 h-full w-full flex flex-col items-center justify-center">
                <h1 className="absolute top-[12vh] w-full text-center text-[6vw] nunito-sans-def">
                    Chess.
                </h1>

                <div>
                    {user === "" ? <UserRequest su={setUser} /> : <RoomList u={user} />}
                </div>
            </div>
        </div>
    )
}