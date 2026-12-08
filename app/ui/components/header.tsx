import Link from 'next/link'
import NavLinks from './nav-links'
import '@/app/ui/styles/header.css'

const Header = () => {
    return (
        <header className='navbar'>
            <Link href='/' className='navbar-brand'>
                🏡 Cbour
            </Link>
            <NavLinks />
        </header>
    )
}

export default Header
