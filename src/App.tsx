import { Route, Routes } from 'react-router-dom'
import { GuestOnly, RequireAuth } from './auth/routes'
import { AppShell } from './components/AppShell'
import { ExplorePage } from './pages/ExplorePage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { ProfileListPage } from './pages/ProfileListPage'
import { RegisterPage } from './pages/RegisterPage'
import { SearchPage } from './pages/SearchPage'
import { ThreadPage } from './pages/ThreadPage'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>

      <Route element={<AppShell />}>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<HomePage />} />
        </Route>
        <Route path="/perfil/:handle" element={<ProfilePage />} />
        <Route path="/perfil/:handle/seguidores" element={<ProfileListPage kind="followers" />} />
        <Route path="/perfil/:handle/seguindo" element={<ProfileListPage kind="following" />} />
        <Route path="/post/:id" element={<ThreadPage />} />
        <Route path="/explorar" element={<ExplorePage />} />
        <Route path="/buscar" element={<SearchPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
