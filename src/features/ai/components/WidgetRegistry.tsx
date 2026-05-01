import React from 'react';

type WidgetProps = { payload: any };

const Registry: Record<string, React.FC<WidgetProps>> = {
  timeline: ({ payload }) => (
    <div className="bg-slate-100 p-3 rounded-md text-sm">
      <div className="font-medium mb-1">📊 Таймлайн давления</div>
      <div className="flex gap-2">
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex-1 h-12 bg-white rounded border flex items-center justify-center text-xs">
            {p.minute}'
          </div>
        ))}
      </div>
    </div>
  ),
  stat: ({ payload }) => (
    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-md">
      {Object.entries(payload).map(([k, v]) => (
        <div key={k} className="flex justify-between text-sm border-b pb-1">
          <span className="text-muted">{k}</span>
          <span className="font-semibold">{String(v)}</span>
        </div>
      ))}
    </div>
  ),
  fallback: ({ payload }) => (
    <pre className="bg-slate-50 p-3 rounded-md text-xs overflow-x-auto">{JSON.stringify(payload, null, 2)}</pre>
  )
};

export const DynamicWidget = ({ type, payload }: { type: string; payload: any }) => {
  const Component = Registry[type] || Registry.fallback;
  return <Component payload={payload} />;
};