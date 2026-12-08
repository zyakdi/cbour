'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
    { href: '/todo', label: 'To-Do' },
]

const NavLinks = () => {
    const pathname = usePathname()

    return (
        <nav className='navbar-links'>
            {links.map(({ href, label }) => {
                const isActive = pathname === href
                return (
                    <Link
                        key={href}
                        href={href}
                        className={`navbar-link ${isActive ? 'active' : ''}`}
                        aria-current={isActive ? 'page' : undefined}
                    >
                        {label}
                    </Link>
                )
            })}
        </nav>
    )
}

export default NavLinks
