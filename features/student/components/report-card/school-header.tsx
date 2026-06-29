export function SchoolHeader() {
  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME ?? "School Name"
  const address = process.env.NEXT_PUBLIC_SCHOOL_ADDRESS ?? ""
  const email = process.env.NEXT_PUBLIC_SCHOOL_EMAIL ?? ""
  const phone = process.env.NEXT_PUBLIC_SCHOOL_PHONE ?? ""

  return (
    <div className="flex flex-col items-center text-center mb-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="size-14 relative flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="School Logo"
            className="object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none"
            }}
          />
        </div>
        <div>
          <h1 className="text-lg font-bold uppercase tracking-wider">{schoolName}</h1>
          {address && <p className="text-[10px] text-muted-foreground">{address}</p>}
          {(email || phone) && (
            <p className="text-[10px] text-muted-foreground">
              {email && `Email: ${email}`}{email && phone && " | "}{phone && `Tel: ${phone}`}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
