import { useParallax } from '@gfazioli/mantine-parallax';
import { Box, Code, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  const { ref, rotateX, rotateY, isActive, source, reducedMotion } = useParallax<HTMLDivElement>({
    threshold: 24,
    keyboardEnabled: true,
  });

  return (
    <Stack align="center" gap="md" py="xl">
      {/* The element that receives the input: it never tilts */}
      <Box
        ref={ref}
        tabIndex={0}
        aria-label="Tilting card. Use the arrow keys to tilt it, Escape to reset it."
        w="100%"
        maw={280}
        // Under reduced motion the hook turns the input off: let the page scroll again
        style={{ perspective: '800px', touchAction: reducedMotion ? 'auto' : 'none' }}
      >
        {/* The element that tilts */}
        <Box
          h={160}
          p="xl"
          bdrs="lg"
          bg="var(--mantine-color-default)"
          bd="1px solid var(--mantine-color-default-border)"
          style={{
            transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
            transition: `transform ${isActive ? 100 : 300}ms ease-out`,
          }}
        >
          <Text fw={600}>Plain markup</Text>
          <Text size="sm" c="dimmed" mt="xs">
            Two boxes and the hook, no Parallax component.
          </Text>
        </Box>
      </Box>
      <Code>
        rotateX {rotateX.toFixed(1)}° · rotateY {rotateY.toFixed(1)}° · source {source ?? 'none'}
      </Code>
    </Stack>
  );
}

const code = `
import { useParallax } from '@gfazioli/mantine-parallax';
import { Box, Code, Stack, Text } from '@mantine/core';

function Demo() {
  const { ref, rotateX, rotateY, isActive, source, reducedMotion } = useParallax<HTMLDivElement>({
    threshold: 24,
    keyboardEnabled: true,
  });

  return (
    <Stack align="center" gap="md" py="xl">
      {/* The element that receives the input: it never tilts */}
      <Box
        ref={ref}
        tabIndex={0}
        aria-label="Tilting card. Use the arrow keys to tilt it, Escape to reset it."
        w="100%"
        maw={280}
        // Under reduced motion the hook turns the input off: let the page scroll again
        style={{ perspective: '800px', touchAction: reducedMotion ? 'auto' : 'none' }}
      >
        {/* The element that tilts */}
        <Box
          h={160}
          p="xl"
          bdrs="lg"
          bg="var(--mantine-color-default)"
          bd="1px solid var(--mantine-color-default-border)"
          style={{
            transform: \`rotateX(\${rotateX}deg) rotateY(\${rotateY}deg)\`,
            transition: \`transform \${isActive ? 100 : 300}ms ease-out\`,
          }}
        >
          <Text fw={600}>Plain markup</Text>
          <Text size="sm" c="dimmed" mt="xs">
            Two boxes and the hook, no Parallax component.
          </Text>
        </Box>
      </Box>
      <Code>
        rotateX {rotateX.toFixed(1)}° · rotateY {rotateY.toFixed(1)}° · source{' '}
        {source ?? 'none'}
      </Code>
    </Stack>
  );
}
`;

export const headless: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
