import { Layout, Spin, theme } from 'antd';
import { Course } from '@client/services/models';
import { CourseNoAccess } from '../modules/Course/components/CourseNoAccess';
import { Header } from '@client/shared/components/Header';
import { ReactNode } from 'react';

type Props = {
  loading: boolean;
  githubId: string;
  course: Course | null;
  title?: string;
  children?: ReactNode;
  showCourseName?: boolean;
};

export function CoursePageLayout(props: Props) {
  const { token } = theme.useToken();

  if (props.course == null) {
    return <CourseNoAccess />;
  }

  return (
    <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <Header title={props.title} showCourseName={props.showCourseName} />
      <Layout.Content style={{ margin: 16 }}>
        <Spin spinning={props.loading}>{props.children}</Spin>
      </Layout.Content>
    </Layout>
  );
}
