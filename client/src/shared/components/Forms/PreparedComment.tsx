import { Typography } from 'antd';
import { FC } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export const markdownLabel = '{markdown}\n';

type Props = {
  text?: string;
};

const PreparedComment: FC<Props> = ({ text = '' }) => {
  const isMD = text.startsWith(markdownLabel);
  const state = isMD ? text.slice(markdownLabel.length) : text;

  /**
   * In order to not affect the comments created in previosly versions of RS App, this component use a special mark for the markdown syntax.
   */
  return (
    <>
      {isMD ? (
        <Typography.Text>
          <ReactMarkdown rehypePlugins={[remarkGfm]}>{state}</ReactMarkdown>
        </Typography.Text>
      ) : (
        <Typography.Text>
          {state.split('\n').map((item, i) => (
            <div key={i}>{item}</div>
          ))}
        </Typography.Text>
      )}
    </>
  );
};

export default PreparedComment;
