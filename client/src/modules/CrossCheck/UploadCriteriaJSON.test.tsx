import { render, screen } from '@testing-library/react';
import type { UploadProps } from 'antd';
import { UploadCriteriaJSON } from './UploadCriteriaJSON';

// --- Brittle-widget policy -------------------------------------------------
// antd Upload wires up file selection / drag-drop that is unusable in jsdom for
// driving the parse branch. Stub it to expose `onChange` via a button so the
// test can fire controlled UploadChangeParam payloads. FileReader is stubbed
// below so we feed the parser controlled JSON text and assert the result.
const renderUpload = vi.hoisted(() => vi.fn<(props: UploadProps) => void>());
function Upload(props: UploadProps & { children?: React.ReactNode }) {
  renderUpload(props);
  return <div data-testid="upload-stub">{props.children}</div>;
}

vi.mock('antd', async () => {
  const actual = await vi.importActual<typeof import('antd')>('antd');

  return { ...actual, Upload };
});

// Controllable FileReader. The component assigns `onload` *after* calling
// readAsText, so defer the callback to a microtask to mirror real async reads.
// Errors thrown by onload (e.g. JSON.parse on bad input) are captured rather than
// surfaced as unhandled rejections so tests can assert the observable effect.
let nextResult = '';
const onloadError = vi.fn();
class MockFileReader {
  onload: ((e: { target: { result: string } }) => void) | null = null;
  readAsText() {
    Promise.resolve().then(() => {
      try {
        this.onload?.({ target: { result: nextResult } });
      } catch (error) {
        onloadError(error);
      }
    });
  }
}

const { warning, success } = vi.hoisted(() => ({ warning: vi.fn(), success: vi.fn() }));
vi.mock('@client/hooks', () => ({
  useMessage: () => ({ message: { warning, success, error: vi.fn(), info: vi.fn() } }),
}));

async function fireUpload(jsonText: string, fileName = 'criteria.json') {
  nextResult = jsonText;
  renderUpload.mock.lastCall?.[0].onChange?.({
    file: { status: 'done', name: fileName, originFileObj: new Blob([jsonText]) },
  } as never);
  // Flush the deferred FileReader.onload microtask.
  await Promise.resolve();
  await Promise.resolve();
}

beforeAll(() => {
  vi.stubGlobal('FileReader', MockFileReader);
});
afterAll(() => {
  vi.unstubAllGlobals();
});

describe('<UploadCriteriaJSON /> parse branches', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    renderUpload.mockClear();
  });

  it('handles valid, empty, missing, invalid, and unfinished uploads', async () => {
    const onLoad = vi.fn();
    render(<UploadCriteriaJSON onLoad={onLoad} />);

    expect(screen.getByText('Click to Upload Criteria (JSON)')).toBeInTheDocument();

    await fireUpload(
      JSON.stringify({
        criteria: [
          { type: 'title', title: 'Heading' },
          { type: 'subtask', max: 10, text: 'Do the thing' },
        ],
      }),
    );

    expect(onLoad).toHaveBeenCalledWith([
      // Title rows are transformed: title -> text.
      { type: 'title', text: 'Heading' },
      { type: 'subtask', max: 10, text: 'Do the thing' },
    ]);
    expect(success).toHaveBeenCalledWith('criteria.json file uploaded successfully');

    [onLoad, warning, success].forEach(mock => mock.mockClear());

    await fireUpload(JSON.stringify({ criteria: [] }));

    expect(warning).toHaveBeenCalledWith('There is no criteria for downloading');
    expect(onLoad).not.toHaveBeenCalled();

    [onLoad, warning, success].forEach(mock => mock.mockClear());

    await fireUpload(JSON.stringify({ somethingElse: true }));

    expect(warning).toHaveBeenCalledWith('There is no criteria for downloading');
    expect(onLoad).not.toHaveBeenCalled();

    [onLoad, warning, success].forEach(mock => mock.mockClear());
    onloadError.mockClear();

    await fireUpload('not-valid-json');

    // JSON.parse threw inside onload (captured by the FileReader mock).
    expect(onloadError.mock.lastCall?.[0]).toBeInstanceOf(Error);
    expect(onLoad).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();

    [onLoad, warning, success].forEach(mock => mock.mockClear());

    renderUpload.mock.lastCall?.[0].onChange?.({
      file: { status: 'uploading', name: 'criteria.json' },
    } as never);
    await Promise.resolve();

    expect(onLoad).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(warning).not.toHaveBeenCalled();
  });
});
