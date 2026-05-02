import React from 'react'

const PageHeader = ({title, subtitle, children}) => {
  return (
    <div className="surface-card mb-6 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="section-kicker mb-3">Workspace</p>
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-950">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  )
}

export default PageHeader
