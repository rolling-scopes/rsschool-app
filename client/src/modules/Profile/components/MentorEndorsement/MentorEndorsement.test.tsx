import { act, render, screen } from '@testing-library/react';
import { setupUser } from '@client/__tests__/setupUser';
import { MentorEndorsement } from './MentorEndorsement';

// --- Boundary mock ---------------------------------------------------------
// ProfileApi is instantiated at module scope; getEndorsement is called via useAsync
// only when the modal is open.
const { getEndorsement } = vi.hoisted(() => ({ getEndorsement: vi.fn() }));

function MockProfileApi() {
  return { getEndorsement };
}

vi.mock('@client/api', async () => ({
  ...(await vi.importActual('@client/api')),
  ProfileApi: MockProfileApi,
}));

function makeProps(overrides: Partial<Parameters<typeof MentorEndorsement>[0]> = {}) {
  return {
    open: true,
    githubId: 'octocat',
    onClose: vi.fn(),
    ...overrides,
  } as Parameters<typeof MentorEndorsement>[0];
}

describe('<MentorEndorsement />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getEndorsement.mockResolvedValue({
      data: {
        summary: 'Line one\nLine two',
        data: { name: 'Joe', empty: null, nested: { keep: 'yes', drop: null } },
      },
    });
  });

  it('does not fetch when the modal is closed', async () => {
    // eslint-disable-next-line testing-library/no-unnecessary-act -- Await the closed modal's async hook
    await act(async () => {
      render(<MentorEndorsement {...makeProps({ open: false })} />);
    });
    expect(getEndorsement).not.toHaveBeenCalled();
  });

  it('fetches and renders the cleaned endorsement, then closes on OK', async () => {
    const user = setupUser();
    const props = makeProps();
    render(<MentorEndorsement {...props} />);

    expect(await screen.findByText('Generated Text')).toBeInTheDocument();
    expect(getEndorsement).toHaveBeenCalledWith('octocat');
    expect(screen.getByText(/Line one/)).toBeInTheDocument();
    expect(screen.getByText(/Line two/)).toBeInTheDocument();

    await screen.findByText('Data Model');
    // The read-only JSON dump is the only textbox in the modal.
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    const json = JSON.parse(textarea.value);
    expect(json).toEqual({ name: 'Joe', nested: { keep: 'yes' } });
    expect(json).not.toHaveProperty('empty');

    await user.click(screen.getByRole('button', { name: /ok/i }));
    expect(props.onClose).toHaveBeenCalled();
  });

  it('shows an error alert when the request fails', async () => {
    getEndorsement.mockRejectedValueOnce(new Error('generation failed'));
    render(<MentorEndorsement {...makeProps()} />);

    expect(await screen.findByText('generation failed')).toBeInTheDocument();
  });
});
