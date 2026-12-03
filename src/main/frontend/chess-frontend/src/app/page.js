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
    return <span>{open ? "T" : "F"}</span>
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
        <table>
            <tbody>
            <tr>
                <th>Room</th>
                <th>Opponent</th>
                <th>Open</th>
            </tr>
            {roomList.map(e => (
                <tr key={e.name} onClick={() => {window.open(`/chessboard?room=${e.name}&user=${user}&owner=${e.owner}`)}}>
                    <td>{e.name}</td>
                    <td>{e.owner}</td>
                    <td> <RoomOpenStatus room={e.name}></RoomOpenStatus> </td>
                </tr>
            ))}
            </tbody>
        </table>
    )
}

function CreateRoom({snr, user}) {
    const [content, setContent] = useState("")

    function handleClick() {
        fetch(`/api/rooms?room=${content}&owner=${user}`, {"method":"post"})
        snr(false)
        window.open(`/chessboard?room=${content}&owner=${user}`)
    }

    return (
        <div className="flex flex-col">
            <div>
                <input type="text" onChange={(e) => {setContent(e.target.value)}}/>
            </div>
            <div className="flex flex-row gap-1">
                <button onClick={handleClick}>Create Room</button>
                <button onClick={() => snr(false)}>Cancel</button>
            </div>
        </div>
    )
}

function UserRequest({su}) {
    const [content, setContent] = useState("")
    return (
        <div>
            <input type="text" onChange={(e) => {setContent(e.target.value)}}/>
            <button onClick={() => {su(content)}}>Accept</button>
        </div>
    )
}

function RoomList({u}) {
    const [newRoom, setNewRoom] = useState(false);

    return (
        <div>
            <h1>Room list</h1>
            <div>
                <Rooms user={u}></Rooms>
                <button onClick={() => {setNewRoom(true)}}>New room</button>
                {newRoom ? <CreateRoom snr={setNewRoom} user={u}></CreateRoom> : null}
            </div>
        </div>
    )
}

export default function Home() {
    const [user, setUser] = useState("")
    return (
        <div>
            {user === "" ? <UserRequest su={setUser}></UserRequest> : <RoomList u={user}></RoomList>}
        </div>
    )
}