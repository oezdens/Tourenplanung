import { Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="flex h-screen w-full bg-background-light dark:bg-background-dark">
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
