import { renderToStaticMarkup } from 'react-dom/server';
import { dynamicWithSkeleton } from './dynamicWithSkeleton';

function LoadedContent() {
  return <p>Loaded content</p>;
}

it('renders an active skeleton on the server and defers loading to the client', () => {
  const loadContent = vi.fn(async () => ({ default: LoadedContent }));
  const DynamicContent = dynamicWithSkeleton(loadContent);

  expect(renderToStaticMarkup(<DynamicContent />)).toContain('ant-skeleton-active');
  expect(loadContent).not.toHaveBeenCalled();
});
