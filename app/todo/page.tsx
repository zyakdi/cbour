const todos = [
  "Mettre le lien d'une cagnotte ou l'IBAN de Cbour",
]

export default function page() {
  return (
    <main className='flex flex-1 w-full max-w-3xl mx-auto flex-col gap-6 py-16 px-6 font-sans'>
      <h1 className='text-2xl font-semibold'>To-Do</h1>
      <ul className='flex flex-col gap-3'>
        {todos.map((todo, index) => (
          <li
            key={index}
            className='flex items-center gap-3 rounded-lg bg-white/5 px-4 py-3'
          >
            <span className='size-4 shrink-0 rounded-full border-2 border-[blanchedalmond]' />
            {todo}
          </li>
        ))}
      </ul>
    </main>
  )
}
