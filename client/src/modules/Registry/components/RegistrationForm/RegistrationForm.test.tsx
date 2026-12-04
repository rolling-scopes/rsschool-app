import { render, screen, waitFor } from '@testing-library/react';
import { setupUser } from '@client/__tests__/setupUser';
import { Form, Input } from 'antd';
import { FORM_TITLES } from '@client/modules/Registry/constants';
import { RegistrationForm } from './RegistrationForm';

// useFormLayout reads antd's Grid.useBreakpoint (destructured at module-init, so it cannot be
// monkey-patched after import). Mock the hook with a controllable small-screen flag; the hook's
// own breakpoint→layout logic is covered separately in useFormLayout.test.ts.
const { layoutState } = vi.hoisted(() => ({ layoutState: { isSmallScreen: false } }));
vi.mock('@client/modules/Registry/hooks', async () => {
  const actual = await vi.importActual<typeof import('@client/modules/Registry/hooks')>(
    '@client/modules/Registry/hooks',
  );
  return {
    ...actual,
    useFormLayout: () => ({
      formLayout: layoutState.isSmallScreen ? 'vertical' : 'horizontal',
      isSmallScreen: layoutState.isSmallScreen,
    }),
  };
});

const steps = [
  {
    title: 'general',
    content: <span>general-content</span>,
  },
  {
    title: 'done',
    content: <span>done-content</span>,
  },
];

const FormWrapper = ({ type }: { type?: 'mentor' | 'student' }) => {
  const [form] = Form.useForm();

  return <RegistrationForm form={form} handleSubmit={vi.fn()} steps={steps} currentStep={0} type={type} />;
};

const renderForm = (type?: 'mentor' | 'student') => {
  render(<FormWrapper type={type} />);
};

describe('RegistrationForm', () => {
  test('should render the mentor form, steps and current content', async () => {
    renderForm();

    const form = await screen.findByRole('form');
    expect(form).toBeInTheDocument();
    expect(screen.getByText(FORM_TITLES.mentorForm)).toBeInTheDocument();
    steps.forEach(({ title }) => expect(screen.getByText(title)).toBeInTheDocument());
    expect(screen.getByText(`${steps[0]?.title}-content`)).toBeInTheDocument();
  });

  test('should render student form title', async () => {
    renderForm('student');

    const title = await screen.findByText(FORM_TITLES.studentForm);
    expect(title).toBeInTheDocument();
  });

  test('hides step titles on small screens', async () => {
    // Force the small-screen layout so `isSmallScreen ? null : title` takes the null branch.
    layoutState.isSmallScreen = true;
    try {
      renderForm();

      await screen.findByRole('form');
      // Step titles are replaced with null on small screens, so they are not in the document.
      expect(screen.queryByText('general')).not.toBeInTheDocument();
      expect(screen.queryByText('done')).not.toBeInTheDocument();
    } finally {
      layoutState.isSmallScreen = false;
    }
  });

  test('scrolls to the first invalid field when submit fails validation', async () => {
    const user = setupUser();
    const scrollToField = vi.fn();

    const stepsWithRequired = [
      {
        title: 'general',
        content: (
          <>
            <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Email is required' }]}>
              <Input />
            </Form.Item>
            {/* A submit-type button inside the form triggers onFinish / onFinishFailed. */}
            <button type="submit">submit-step</button>
          </>
        ),
      },
    ];

    const Wrapper = () => {
      const [form] = Form.useForm();
      return (
        <RegistrationForm
          form={{ ...form, scrollToField }}
          handleSubmit={vi.fn()}
          steps={stepsWithRequired}
          currentStep={0}
        />
      );
    };

    render(<Wrapper />);

    await user.click(screen.getByRole('button', { name: 'submit-step' }));

    // Validation fails → onFinishFailed runs → scrollToField is called with the field name array.
    await waitFor(() => expect(scrollToField).toHaveBeenCalledWith(['email']));
  });
});
