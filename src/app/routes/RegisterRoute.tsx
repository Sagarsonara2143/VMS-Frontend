import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RegistrationPage } from '@/features/auth/registration/pages/RegistrationPage'

export function RegisterRoute() {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'VMS · Register your company'
  }, [])
  return <RegistrationPage back={() => navigate('/login')} />
}
