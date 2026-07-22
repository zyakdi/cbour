import React from 'react'

export default function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className='bg-red-500'>
        layout
      {children}
    </div>
  )
}
