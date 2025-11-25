import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SettingsForm from '@/components/settings-form'

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data } = await supabase
    .from('settings')
    .select('*')
    .single()

  return (
    <div className="container mx-auto py-8 animate-fade-in-up">
      <SettingsForm initialSettings={data } />
    </div>
  )
}
