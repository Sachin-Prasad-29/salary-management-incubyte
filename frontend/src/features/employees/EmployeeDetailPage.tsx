import { Title } from '@mantine/core';
import { useParams } from 'react-router-dom';

export function EmployeeDetailPage() {
  const { id } = useParams();
  return <Title order={2}>Employee {id}</Title>;
}
