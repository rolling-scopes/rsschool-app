import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TasksChart } from './TasksChart';

// Brittle chart widget: stub @ant-design/plots Pie. Capture the config so we can drive
// the onEvent handler (element:click) and assert on derived legend/tooltip/label config.
type ChartProps = {
  onEvent: (chart: unknown, event: { type: string; data?: { data: { status: string; value: number } } }) => void;
  data: { status: string; value: number }[];
  angleField: string;
  colorField: string;
  theme: string;
  legend: { color: { itemLabelText: (d: string | { label: string }) => string } };
  tooltip: { items: ((d: { status: string; value: number }) => { name: string; value: number })[] };
};
const renderPie = vi.hoisted(() => vi.fn<(props: ChartProps) => void>());
vi.mock('@ant-design/plots', () => ({
  Pie: (config: ChartProps) => {
    renderPie(config);
    const { onEvent } = config;
    return (
      <div data-testid="pie">
        <button
          type="button"
          onClick={() => onEvent({}, { type: 'element:click', data: { data: { status: 'done', value: 3 } } })}
        >
          fire-click
        </button>
        <button type="button" onClick={() => onEvent({}, { type: 'element:mouseover', data: undefined })}>
          fire-noop
        </button>
        <button type="button" onClick={() => onEvent({}, { type: 'element:click', data: undefined })}>
          fire-empty
        </button>
      </div>
    );
  },
  PieConfig: {},
}));

const data = [
  { status: 'done', value: 3 },
  { status: 'available', value: 5 },
];

describe('<TasksChart />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('configures the chart, formats labels, and handles chart events', () => {
    const onItemSelected = vi.fn();
    render(<TasksChart data={data} onItemSelected={onItemSelected} />);

    expect(screen.getByTestId('pie')).toBeInTheDocument();
    const config = renderPie.mock.lastCall![0];
    expect(config.data).toEqual(data);
    expect(config.angleField).toBe('value');
    expect(config.colorField).toBe('status');
    // theme comes from the (mocked) useTheme hook → 'light'
    expect(config.theme).toBe('light');

    fireEvent.click(screen.getByText('fire-click'));
    expect(onItemSelected).toHaveBeenCalledWith({ status: 'done', value: 3 });

    fireEvent.click(screen.getByText('fire-noop'));
    fireEvent.click(screen.getByText('fire-empty'));
    expect(onItemSelected).toHaveBeenCalledTimes(1);

    const { legend } = config;
    // string datum
    expect(legend.color.itemLabelText('done')).toBe('Done');
    // object datum
    expect(legend.color.itemLabelText({ label: 'available' })).toBe('Available');
    // empty datum
    expect(legend.color.itemLabelText('')).toBe('');

    const { tooltip } = config;
    expect(tooltip.items[0]({ status: 'done', value: 3 })).toEqual({ name: 'Done', value: 3 });
  });
});
