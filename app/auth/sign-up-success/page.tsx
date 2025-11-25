export default function Page() {
  return (
    <div className="flex flex-col min-h-screen bg-brand-primary text-white">
      <main className="flex flex-1 items-center justify-center">
        <div className="max-w-md w-full px-4">
          <div className="bg-brand-secondary p-8 rounded-lg shadow-xl text-center space-y-4">
            <h2 className="text-2xl font-bold">Thank you for signing up!</h2>
            <p className="text-lg">Please check your email to confirm your account.</p>
            <p className="text-sm text-brand-light/80">
              Once confirmed, you can log in and start using your account.
            </p>
          </div>
        </div>
      </main>

    </div>
  )
}
