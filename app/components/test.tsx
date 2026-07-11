import Image from 'next/image'
import React from 'react'


const test = () => {
    return (
        <div>
            <div>Salut la famille, bienvenue sur le site de Cbour 🌞</div>
            <Image src="/reunis.jpeg" alt="Reunis a boursay" width={1000} height={1000}/>
        </div>
    )
}

export default test