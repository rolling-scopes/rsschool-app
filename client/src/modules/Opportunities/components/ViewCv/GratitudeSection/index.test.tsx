import { fromPartial } from '@total-typescript/shoehorn';
import { render, screen } from '@testing-library/react';
import { GratitudeDto } from '@client/api';
import { GratitudeSection } from './index';

vi.mock('./GratitudeList', () => ({
  GratitudeList: () => <div>Mock GratitudeList</div>,
}));

describe('GratitudeSection', () => {
  test('should display nothing if data is empty', () => {
    const { container } = render(<GratitudeSection data={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  test('should display nothing if data is not provided', () => {
    const { container } = render(<GratitudeSection data={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  test('should display gratitudes list if data is provided', () => {
    const mockData = fromPartial<GratitudeDto[]>([
      { comment: 'Feedback 1' },
      { comment: 'Feedback 2' },
      { comment: 'Feedback 3' },
    ]);

    render(<GratitudeSection data={mockData} />);

    const totalCount = screen.getByText(`Total count: ${mockData.length}`);
    const gratitudeList = screen.getByText('Mock GratitudeList');

    expect(totalCount).toBeInTheDocument();
    expect(gratitudeList).toBeInTheDocument();
  });
});
