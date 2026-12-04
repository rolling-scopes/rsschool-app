type Props = {
  url: string;
  title?: string;
  text?: string;
};

export const Link = ({ url, text, title }: Props) => {
  return (
    <a title={title} className="rs-link" target="_blank" rel="nofollow noreferrer" href={url}>
      {text}
    </a>
  );
};
