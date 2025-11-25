'use client'

import { useEffect, useRef, useState } from 'react'
import {
  createClientComponentClient,
  User,
} from '@supabase/auth-helpers-nextjs'
import { Camera } from 'lucide-react'

export default function AvatarUpload({
  user,
  onUpload,
}: {
  user: User
  onUpload: (url: string) => void
}) {
  const supabase = createClientComponentClient()
  const [uploading, setUploading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.user_metadata?.avatar_url || null
  )

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAvatarUrl(user?.user_metadata?.avatar_url || null)
  }, [user])

  // ---- Upload Handler ----
  const uploadAvatar = async (e: any) => {
    try {
      setUploading(true)
      const file = e.target.files[0]

      if (!file) return

      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}-${Date.now()}.${fileExt}`

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('user-avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from('user-avatars').getPublicUrl(filePath)

      // Save to user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl },
      })

      if (updateError) throw updateError

      setAvatarUrl(publicUrl)
      onUpload(publicUrl)
    } catch (err: any) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="relative">
      {/* Avatar + Pulse Animation */}
      <div
        className="
        relative h-20 w-20 rounded-full border-2 border-brand-accent 
        shadow-lg cursor-pointer group overflow-hidden
        hover:scale-105 transition-all
        before:absolute before:inset-0 before:rounded-full
        before:animate-pulse before:bg-brand-accent/20
      "
        onClick={() => inputRef.current?.click()}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="avatar"
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-white text-xl font-bold">
            {user?.email?.[0]?.toUpperCase()}
          </div>
        )}

        {/* Camera Icon Hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
          <Camera size={28} className="text-white" />
        </div>
      </div>

      {/* Hidden Input */}
      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        onChange={uploadAvatar}
        className="hidden"
      />

      {uploading && (
        <p className="text-xs text-brand-light mt-1">Uploading...</p>
      )}
    </div>
  )
}
