'use client'
import { Button } from '@heroui/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

const test = () => {
    const router = useRouter()
    return (
        <>
            <div className='flex flex-col '>
                <div>Salut la famille, bienvenue sur le site de Cbour 🌞</div>
                <Image loading="eager" src="/reunis.jpeg" alt="Reunis a boursay" width={1000} height={1000} />
                <div className='text-center'>
                    <Button onClick={() => router.push('/todo')} className={'m-3 bg-white text-gray-900 font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-gray-100 transition'}>
                        To-Do-List
                    </Button>
                </div>
            </div>
        </>
    )
}

export default test