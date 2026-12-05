import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { ChartBar, ChevronsLeft, ChevronsRight, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

const NAV_EXPANDED = 240;
const NAV_COLLAPSED = 72;

function BrandMark({ collapsed }: { collapsed: boolean }) {
  return (
    <Group gap="sm" px={collapsed ? 0 : 'xs'} py="sm" wrap="nowrap" justify="center">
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
      {!collapsed ? (
        <Box style={{ minWidth: 0 }}>
          <Text fw={600} lh={1.2}>
            ACME Salary
          </Text>
          <Text size="xs" c="dimmed">
            Management
          </Text>
        </Box>
      ) : null}
    </Group>
  );
}

function sideNavStyles(active: boolean, collapsed: boolean) {
  return {
    root: {
      minHeight: 44,
      justifyContent: collapsed ? 'center' : undefined,
      backgroundColor: active ? '#E9EFF5' : 'transparent',
      color: active ? '#1F3A5F' : '#5E6B78',
      fontWeight: active ? 600 : 400,
      '&:hover': {
        backgroundColor: active ? '#E9EFF5' : '#EEF2F6',
      },
    },
    section: {
      marginInlineEnd: collapsed ? 0 : undefined,
    },
    body: {
      display: collapsed ? 'none' : undefined,
    },
  };
}

function NavItem({
  to,
  label,
  icon,
  active,
  collapsed,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const link = (
    <NavLink
      component={Link}
      to={to}
      label={label}
      leftSection={icon}
      active={active}
      onClick={onNavigate}
      aria-label={label}
      styles={sideNavStyles(active, collapsed)}
    />
  );

  if (!collapsed) return link;

  return (
    <Tooltip label={label} position="right" withArrow openDelay={200}>
      {link}
    </Tooltip>
  );
}

export function AppLayout() {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] = useDisclosure();
  const [desktopCollapsed, { toggle: toggleDesktop }] = useDisclosure(false);
  const location = useLocation();
  const onInsights = location.pathname.startsWith('/insights');
  const onEmployees = location.pathname.startsWith('/employees');
  const navWidth = desktopCollapsed ? NAV_COLLAPSED : NAV_EXPANDED;

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{
        width: navWidth,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileOpened },
      }}
      padding="lg"
      transitionDuration={200}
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
          <Burger
            opened={mobileOpened}
            onClick={toggleMobile}
            size="sm"
            aria-label="Toggle navigation"
          />
          <Text fw={600}>ACME Salary</Text>
          <Box w={28} />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p={desktopCollapsed ? 'sm' : 'md'}>
        <Stack gap="lg" h="100%">
          <BrandMark collapsed={desktopCollapsed} />

          <Stack gap={4} style={{ flex: 1 }}>
            <NavItem
              to="/insights"
              label="Insights"
              icon={<ChartBar size={18} strokeWidth={1.75} />}
              active={onInsights}
              collapsed={desktopCollapsed}
              onNavigate={closeMobile}
            />
            <NavItem
              to="/employees"
              label="Employees"
              icon={<Users size={18} strokeWidth={1.75} />}
              active={onEmployees}
              collapsed={desktopCollapsed}
              onNavigate={closeMobile}
            />
          </Stack>

          {!desktopCollapsed ? (
            <Box pt="md" style={{ borderTop: '1px solid #D9E0E7' }}>
              <Text size="xs" fw={500} c="dimmed">
                HR administration
              </Text>
              <Text size="xs" c="dimmed" mt={4}>
                8 countries · USD reporting
              </Text>
            </Box>
          ) : null}

          <Tooltip
            label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            position="right"
            withArrow
            openDelay={200}
          >
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              onClick={toggleDesktop}
              aria-label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              visibleFrom="sm"
              style={{ alignSelf: desktopCollapsed ? 'center' : 'flex-end' }}
            >
              {desktopCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
            </ActionIcon>
          </Tooltip>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
