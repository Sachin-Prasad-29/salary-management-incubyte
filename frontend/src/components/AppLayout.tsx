import { AppShell, Box, Burger, Group, NavLink, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Link, Outlet, useLocation } from 'react-router-dom';

function BrandMark() {
  return (
    <Group gap="sm" px="xs" py="sm" wrap="nowrap">
      <Box
        w={36}
        h={36}
        style={{
          borderRadius: 8,
          background: 'var(--mantine-color-navy-6)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        A
      </Box>
      <Box style={{ minWidth: 0 }}>
        <Text fw={600} lh={1.2}>
          ACME Salary
        </Text>
        <Text size="xs" c="dimmed">
          Management
        </Text>
      </Box>
    </Group>
  );
}

function sideNavStyles(active: boolean) {
  return {
    root: {
      minHeight: 44,
      backgroundColor: active ? '#E9EFF5' : 'transparent',
      color: active ? '#1F3A5F' : '#5E6B78',
      fontWeight: active ? 600 : 400,
      '&:hover': {
        backgroundColor: active ? '#E9EFF5' : '#EEF2F6',
      },
    },
  };
}

export function AppLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const location = useLocation();
  const onInsights = location.pathname.startsWith('/insights');
  const onEmployees = location.pathname.startsWith('/employees');

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="lg"
      styles={{
        main: {
          backgroundColor: '#F6F8FA',
          minHeight: '100vh',
        },
        navbar: {
          backgroundColor: '#FFFFFF',
          borderRight: '1px solid #D9E0E7',
        },
        header: {
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #D9E0E7',
        },
      }}
    >
      <AppShell.Header hiddenFrom="sm">
        <Group h="100%" px="md" justify="space-between">
          <Burger opened={opened} onClick={toggle} size="sm" aria-label="Toggle navigation" />
          <Text fw={600}>ACME Salary</Text>
          <Box w={28} />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Stack gap="lg" h="100%">
          <BrandMark />

          <Stack gap={4} style={{ flex: 1 }}>
            <NavLink
              component={Link}
              to="/insights"
              label="Insights"
              active={onInsights}
              onClick={close}
              styles={sideNavStyles(onInsights)}
            />
            <NavLink
              component={Link}
              to="/employees"
              label="Employees"
              active={onEmployees}
              onClick={close}
              styles={sideNavStyles(onEmployees)}
            />
          </Stack>

          <Box pt="md" style={{ borderTop: '1px solid #D9E0E7' }}>
            <Text size="xs" fw={500} c="dimmed">
              HR administration
            </Text>
            <Text size="xs" c="dimmed" mt={4}>
              8 countries · USD reporting
            </Text>
          </Box>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
