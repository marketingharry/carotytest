import { PropsWithChildren, ReactNode } from 'react';

type CardProps = PropsWithChildren<{
  title: string;
  action?: ReactNode;
}>;

export function Card({ title, action, children }: CardProps) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
