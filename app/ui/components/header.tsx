import Image from 'next/image'
import Link from 'next/link'
import '@/app/ui/styles/header.css'

const Header = () => {
    return (
        <div className='header'>
            <div>To Do list</div>
            <nav className="header-nav">
                <Link href="/house">House</Link>
            </nav>
        </div>
    )
}

export default Header