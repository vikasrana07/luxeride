import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileForm from '@/components/ProfileForm'

export default async function ProfilePage() {
  const supabase = await createClient()

  // Securely get logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  // Fetch profile data from users table
  const { data: profile } = await supabase
    .from('users')
    .select('id, name, email, phone')
    .eq('id', user.id)
    .single()

  return (
    <div className="container mx-auto py-8 animate-fade-in-up">
      <ProfileForm initialProfile={profile} />
    </div>
  )
}
