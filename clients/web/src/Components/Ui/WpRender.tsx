import React from "react";

export default function WpRender({content, ...props}: { content: string; } & React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>) {
  return (
    <div
      {...props}
      className='wp-content text-white'
      dangerouslySetInnerHTML={{
        __html: content
      }}
    />
  );
}
