import { Pie, PieConfig } from '@ant-design/plots';
import { getTaskStatusColor } from '@client/modules/Schedule';
import { CourseScheduleItemDtoStatusEnum } from '@client/api';
import { useMemo } from 'react';
import { useTheme } from '@client/shared/hooks/useTheme';
import capitalize from 'lodash/capitalize';

type Item = { status: string; value: number };

type Props = {
  data: Item[];
  onItemSelected: (item: Item) => void;
};

export function TasksChart({ data, onItemSelected }: Props) {
  const statusColors = useMemo(
    () => data.map(d => getTaskStatusColor(d.status as CourseScheduleItemDtoStatusEnum)),
    [data],
  );
  const { theme } = useTheme();

  const config: PieConfig = {
    data,
    theme,
    angleField: 'value',
    colorField: 'status',
    radius: 1,
    innerRadius: 0.78,
    autoFit: true,
    label: {
      text: 'value',
      position: 'inside',
      style: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: 400,
      },
    },
    scale: {
      color: {
        range: statusColors,
      },
    },
    legend: {
      color: {
        position: 'right',
        layout: { justifyContent: 'center' },
        itemLabelText: (datum: string | { label: string }) => {
          const status = typeof datum === 'object' ? datum.label : datum;
          return status ? capitalize(status) : '';
        },

        itemLabelFontSize: 14,
        itemLabelFontFamily: 'sans-serif',
        rowPadding: 20,
      },
    },
    tooltip: {
      items: [
        (datum: Item) => ({
          name: capitalize(datum.status),
          value: datum.value,
        }),
      ],
    },
    interaction: {
      elementHighlight: true,
    },
    onEvent: (_chart, event) => {
      if (event.type === 'element:click') {
        const detail = 'data' in event ? event.data : undefined;
        const clickedData = detail && typeof detail === 'object' && 'data' in detail ? detail.data : undefined;
        if (
          clickedData &&
          typeof clickedData === 'object' &&
          'status' in clickedData &&
          typeof clickedData.status === 'string' &&
          'value' in clickedData &&
          typeof clickedData.value === 'number'
        ) {
          onItemSelected({ status: clickedData.status, value: clickedData.value });
        }
      }
    },
  };
  return <Pie {...config} />;
}

export default TasksChart;
