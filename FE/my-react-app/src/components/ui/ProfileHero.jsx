import React from "react";
import { Mail, Phone, MapPin, CheckCircle2, Sparkles, User as UserIcon, ImagePlus } from "lucide-react";

export default function ProfileHero({
  name = "Người dùng",
  roleLabel = "Khách thuê",
  roleBadge = null,
  businessName = "",
  email = "",
  phone = "",
  address = "",
  avatar = null,
  onAvatarClick = null,
  isVerified = true,
  partnerBadge = "TrọHub Member",
  actions = null,
  metrics = null,
  embedded = false,
}) {
  const avatarUrl =
    avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
  const hasCustomAvatar = Boolean(avatar);

  const shellClass = embedded
    ? "w-full overflow-hidden bg-white dark:bg-neutral-900 transition-colors"
    : "w-full overflow-hidden rounded-md border border-neutral-200/90 bg-white shadow-xs dark:border-neutral-800 dark:bg-neutral-900 transition-colors";

  return (
    <div className={shellClass}>
      
      <div className="relative h-32 sm:h-40 lg:h-48 w-full bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-950 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
        {partnerBadge && (
          <div className="absolute top-3.5 right-4 sm:right-6 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs sm:text-sm font-medium text-neutral-200 border border-white/15 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e5c07b]" />
              {partnerBadge}
            </span>
          </div>
        )}
      </div>

      
      <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-0">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            
            <div className="relative shrink-0 -mt-16 sm:-mt-20 lg:-mt-24 z-10">
              {hasCustomAvatar && onAvatarClick ? (
                <div
                  className="h-28 w-28 sm:h-36 sm:w-36 lg:h-40 lg:w-40 rounded-full border-4 border-white bg-neutral-100 shadow-md dark:border-neutral-900 dark:bg-neutral-800 overflow-hidden cursor-pointer"
                  onClick={onAvatarClick}
                >
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : !hasCustomAvatar && onAvatarClick ? (
                <div className="flex flex-col items-center cursor-pointer" onClick={onAvatarClick}>
                  <div className="h-28 w-28 sm:h-36 sm:w-36 lg:h-40 lg:w-40 rounded-full border-4 border-white bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800 flex items-center justify-center">
                    <UserIcon className="h-12 w-12 text-gray-400" />
                  </div>
                  <button
                    type="button"
                    onClick={onAvatarClick}
                    className="mt-2 text-xs text-[#61afef] underline"
                  >
                    Cập nhật ảnh
                  </button>
                </div>
              ) : (
                <div className="h-28 w-28 sm:h-36 sm:w-36 lg:h-40 lg:w-40 rounded-md sm:rounded-md border-4 border-white bg-neutral-100 shadow-md dark:border-neutral-900 dark:bg-neutral-800 overflow-hidden">
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {hasCustomAvatar && onAvatarClick && (
                <button
                  type="button"
                  onClick={onAvatarClick}
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#61afef] text-white shadow-md ring-2 ring-white"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                </button>
              )}

              {isVerified && (
                <div
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow ring-2 ring-white dark:ring-neutral-900"
                  title="Tài khoản đã xác thực"
                >
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              )}
              {isVerified && (
                <div
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow ring-2 ring-white dark:ring-neutral-900"
                  title="Tài khoản đã xác thực"
                >
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              )}
            </div>

            
            <div className="pt-2 sm:pt-4 space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-neutral-950 dark:text-white">
                  {name}
                </h2>
                {roleBadge ? (
                  roleBadge
                ) : (
                  <span className="rounded bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                    {roleLabel}
                  </span>
                )}
              </div>

              {businessName && (
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-medium">
                  {businessName}
                </p>
              )}

              
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 pt-1">
                {email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600 dark:text-neutral-400" />
                    {email}
                  </span>
                )}
                {email && phone && <span>•</span>}
                {phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600 dark:text-neutral-400" />
                    {phone}
                  </span>
                )}
                {address && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-600 dark:text-neutral-400 shrink-0" />
                      <span className="line-clamp-1 max-w-[200px] sm:max-w-md">{address}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          
          {actions && (
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 pt-2 sm:pt-4 shrink-0">
              {actions}
            </div>
          )}
        </div>

        
        {metrics && (
          <div className="mt-6 sm:mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 border-t border-neutral-100 dark:border-neutral-800/80 pt-5">
            {metrics}
          </div>
        )}
      </div>
    </div>
  );
}
