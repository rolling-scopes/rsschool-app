import { Button, Col, Form, Input, message, Result, Row, Typography } from 'antd';
import { PageLayout } from '@client/shared/components/PageLayout';
import { GdprCheckbox, LocationSelect } from '@client/shared/components/Forms';
import { withGoogleMaps } from '@client/components/withGoogleMaps';
import { useState, useContext } from 'react';
import { useAsync, useUpdate } from 'react-use';
import { CoursesService } from '@client/services/courses';
import { Course } from '@client/services/models';
import { UserService } from '@client/services/user';
import { emailPattern, englishNamePattern } from '@client/services/validators';
import { TYPES } from './../../configs/registry';
import { ProfileApi } from '@client/api';
import { Location } from '@common/models/profile';
import { SessionContext, SessionProvider } from '@client/modules/Course/contexts';
import { AuthApi, CreateRegistrationDtoTypeEnum, RegistryApi } from '@client/api';

const defaultColumnSizes = { xs: 18, sm: 10, md: 8, lg: 6 };
const defaultRowGutter = 24;

const courseAlias = 'epamlearningjs';
const profileApi = new ProfileApi();
const registryApi = new RegistryApi();
const authApi = new AuthApi();

type FormData = {
  firstName: string;
  lastName: string;
  primaryEmail: string;
  location: Location;
  gdpr: boolean;
};

function EpamLearningJSPage() {
  const [form] = Form.useForm<FormData>();
  const session = useContext(SessionContext);

  const update = useUpdate();
  const [submitted, setSubmitted] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null as Course | null);
  const [location, setLocation] = useState(null as Location | null);
  const [initialData, setInitialData] = useState(
    null as Partial<Awaited<ReturnType<UserService['getMyProfile']>>> | null,
  );

  useAsync(async () => {
    const userService = new UserService();
    const courseService = new CoursesService();
    const [profile, courses] = await Promise.all([userService.getMyProfile(), courseService.getCourses()]);
    const course = courses.find(course => course.alias === courseAlias) ?? null;
    setActiveCourse(course);
    setInitialData(profile);
    setLocation(profile ? { countryName: profile.countryName ?? '', cityName: profile.cityName ?? '' } : null);
  }, []);

  const handleSubmit = async (model: FormData) => {
    const { location } = model;
    const registryModel = {
      type: TYPES.STUDENT as CreateRegistrationDtoTypeEnum,
      courseId: activeCourse!.id,
    };
    const userModel = {
      cityName: location.cityName,
      countryName: location.countryName,
      primaryEmail: model.primaryEmail,
      firstName: model.firstName,
      lastName: model.lastName,
    };

    try {
      await profileApi.updateUser(userModel);
      await registryApi.createRegistration(registryModel);
      // The auth user (and its course roles) is cached server-side for 10 minutes, so without
      // resetting it a freshly registered student keeps a role-less session and sees no course
      // data. Registration already succeeded here, so a failed reset must not look like an error.
      await authApi.clearAuthUserSessionCache(session.id).catch(() => undefined);
      setSubmitted(true);
    } catch {
      message.error('An error occured. Please try later.');
    }
  };

  let content: React.ReactNode;
  if (activeCourse == null) {
    return null;
  }
  if (submitted) {
    content = (
      <Result
        status="success"
        title="You have successfully registered."
        extra={
          <Button type="primary" href="/epamlearningjs">
            Continue
          </Button>
        }
      />
    );
  } else if (initialData) {
    content = (
      <Form
        layout="vertical"
        form={form}
        initialValues={getInitialValues(initialData)}
        onChange={update}
        className="m-2"
        onFinish={(values: FormData) => handleSubmit({ ...values, location: location! })}
      >
        <Col style={{ margin: '0 20px' }}>
          <Row>
            <Typography.Title level={4}>My Profile</Typography.Title>
          </Row>
          <Row gutter={defaultRowGutter}>
            <Col {...defaultColumnSizes}>
              <Form.Item
                name="firstName"
                label="First Name (in English, as in passport)"
                rules={[{ pattern: englishNamePattern, message: 'First name should be in English' }]}
              >
                <Input placeholder="Dzmitry" />
              </Form.Item>
            </Col>
            <Col {...defaultColumnSizes}>
              <Form.Item
                name="lastName"
                label="Last Name (in English, as in passport)"
                rules={[{ pattern: englishNamePattern, message: 'Last name should be in English' }]}
              >
                <Input placeholder="Varabei" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={defaultRowGutter}>
            <Col {...defaultColumnSizes}>
              <Form.Item
                help="We need your location for understanding audience and use it for mentor distribution."
                name="location"
                label="Location"
                rules={[{ required: true, message: 'Please select city' }]}
                valuePropName={'location'}
              >
                <LocationSelect onChange={setLocation} location={location} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={defaultRowGutter}>
            <Col {...defaultColumnSizes}>
              <Form.Item
                help="We will use your email only for course purposes. No spam emails."
                name="primaryEmail"
                label="Primary Email"
                rules={[{ required: true, pattern: emailPattern, message: 'Email is required' }]}
              >
                <Input placeholder="user@example.com" />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <GdprCheckbox />
          </Row>
          <Button size="large" type="primary" disabled={!form.getFieldValue('gdpr')} htmlType="submit">
            Submit
          </Button>
        </Col>
      </Form>
    );
  }

  return (
    <PageLayout loading={false} title="Registration">
      {content}
    </PageLayout>
  );
}

function getInitialValues({
  countryName,
  cityName,
  ...initialData
}: Partial<Awaited<ReturnType<UserService['getMyProfile']>>>) {
  const location =
    countryName &&
    cityName &&
    ({
      countryName,
      cityName,
    } as Location | null);
  return {
    ...initialData,
    location,
  };
}

function Page() {
  return (
    <SessionProvider>
      <EpamLearningJSPage />
    </SessionProvider>
  );
}

export default withGoogleMaps(Page);
