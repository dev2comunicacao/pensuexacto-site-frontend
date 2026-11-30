import { ReactNode } from "react"

interface ReasonsProps {
  title: string
  icon: ReactNode
  description: string
}

export function Reasons({ title, icon, description }: ReasonsProps) {
  return (
    <article
      className="rounded-[0_40px_0_0] bg-project-surface px-5 pt-5 pb-6 sm:px-[30px] sm:pt-[25px] sm:pb-[30px]"
    >
      <div className="flex gap-[15px]">
        <div className="w-full max-w-[50px] text-project-sky">
          {icon}
        </div>

        <h3 className="whitespace-pre-line font-archivo text-[20px] leading-[26px] font-medium text-project-black">
          {title}
        </h3>
      </div>
      <p className="font-archivo mt-2 text-[16px] leading-5 font-normal text-project-navy">
        {description}
      </p>
    </article>
  )
}
