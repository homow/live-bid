export default function WpRender({content}: { content: string }) {
  return (
    <div
      className='wp-content'
      dangerouslySetInnerHTML={{
        __html: content
      }}
    />
  );
}
