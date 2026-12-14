import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <Center h={300}>
      <Parallax w={{ base: '100%', xs: 320 }}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Parallax</Title>
          <Text c="dimmed" mt="xs">
            The card tilts toward the pointer. Hover it to see the effect.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center h={300}>
      <Parallax w={{ base: '100%', xs: 320 }}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Parallax</Title>
          <Text c="dimmed" mt="xs">
            The card tilts toward the pointer. Hover it to see the effect.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
