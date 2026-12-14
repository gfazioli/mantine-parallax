import { Parallax } from '@gfazioli/mantine-parallax';
import { Code, SimpleGrid, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xl" py="xl">
      <Parallax
        trackWindow
        h={180}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="center" align="center" h="100%" p="md" gap="xs">
          <Code>trackWindow</Code>
          <Text size="sm" ta="center">
            Reaches the edge angle as soon as the pointer leaves the card
          </Text>
        </Stack>
      </Parallax>

      <Parallax
        trackWindow="viewport"
        h={180}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="center" align="center" h="100%" p="md" gap="xs">
          <Code>trackWindow="viewport"</Code>
          <Text size="sm" ta="center">
            Turns gradually as the pointer crosses the page
          </Text>
        </Stack>
      </Parallax>
    </SimpleGrid>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Code, SimpleGrid, Stack, Text } from '@mantine/core';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xl" py="xl">
      <Parallax
        trackWindow
        h={180}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="center" align="center" h="100%" p="md" gap="xs">
          <Code>trackWindow</Code>
          <Text size="sm" ta="center">
            Reaches the edge angle as soon as the pointer leaves the card
          </Text>
        </Stack>
      </Parallax>

      <Parallax
        trackWindow="viewport"
        h={180}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="center" align="center" h="100%" p="md" gap="xs">
          <Code>trackWindow="viewport"</Code>
          <Text size="sm" ta="center">
            Turns gradually as the pointer crosses the page
          </Text>
        </Stack>
      </Parallax>
    </SimpleGrid>
  );
}
`;

export const trackWindow: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
