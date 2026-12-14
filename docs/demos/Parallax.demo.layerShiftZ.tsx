import { Parallax } from '@gfazioli/mantine-parallax';
import { Box, Center, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <Center h={460}>
      <Parallax w={{ base: '100%', xs: 300 }} h={380} radius="lg" threshold={24}>
        {/* The scene moves on shift, inside a box that clips it to the card */}
        <Box
          pos="absolute"
          inset={0}
          style={{ overflow: 'hidden', borderRadius: 'var(--parallax-radius)' }}
        >
          <Parallax.Layer
            shift={20}
            depth={0.2}
            pos="absolute"
            inset={-24}
            bg="linear-gradient(180deg, var(--mantine-color-indigo-9), var(--mantine-color-violet-7) 60%, var(--mantine-color-orange-4))"
          />
          <Parallax.Layer
            shift={20}
            depth={0.5}
            pos="absolute"
            top={64}
            left="calc(50% - 40px)"
            w={80}
            h={80}
            bg="radial-gradient(circle, var(--mantine-color-yellow-1), var(--mantine-color-orange-5))"
            style={{ borderRadius: '50%' }}
          />
          <Parallax.Layer shift={20} depth={0.8} pos="absolute" left={-24} right={-24} bottom={40}>
            <svg
              viewBox="0 0 340 120"
              width="100%"
              height={120}
              preserveAspectRatio="none"
              style={{ display: 'block' }}
            >
              <path
                d="M0 120 L0 70 L50 35 L95 65 L150 15 L205 60 L255 30 L300 55 L340 40 L340 120 Z"
                style={{ fill: 'var(--mantine-color-violet-9)' }}
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={20} depth={1.2} pos="absolute" left={-24} right={-24} bottom={-24}>
            <svg
              viewBox="0 0 340 150"
              width="100%"
              height={150}
              preserveAspectRatio="none"
              style={{ display: 'block' }}
            >
              <path
                d="M0 150 L0 60 L70 25 L130 70 L195 20 L260 65 L340 35 L340 150 Z"
                style={{ fill: 'var(--mantine-color-dark-8)' }}
              />
            </svg>
          </Parallax.Layer>
        </Box>

        {/* The text floats 60 px in front of the card, outside the clipping box */}
        <Parallax.Layer depth={0} z={60} pos="absolute" left={0} right={0} bottom={0} p="xl">
          <Title order={3} c="white">
            Above the card
          </Title>
          <Text c="white" size="sm">
            The scene moves on shift; this text floats in front of the card on z.
          </Text>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Box, Center, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center h={460}>
      <Parallax w={{ base: '100%', xs: 300 }} h={380} radius="lg" threshold={24}>
        {/* The scene moves on shift, inside a box that clips it to the card */}
        <Box pos="absolute" inset={0} style={{ overflow: 'hidden', borderRadius: 'var(--parallax-radius)' }}>
          <Parallax.Layer
            shift={20}
            depth={0.2}
            pos="absolute"
            inset={-24}
            bg="linear-gradient(180deg, var(--mantine-color-indigo-9), var(--mantine-color-violet-7) 60%, var(--mantine-color-orange-4))"
          />
          <Parallax.Layer
            shift={20}
            depth={0.5}
            pos="absolute"
            top={64}
            left="calc(50% - 40px)"
            w={80}
            h={80}
            bg="radial-gradient(circle, var(--mantine-color-yellow-1), var(--mantine-color-orange-5))"
            style={{ borderRadius: '50%' }}
          />
          <Parallax.Layer shift={20} depth={0.8} pos="absolute" left={-24} right={-24} bottom={40}>
            <svg viewBox="0 0 340 120" width="100%" height={120} preserveAspectRatio="none" style={{ display: 'block' }}>
              <path
                d="M0 120 L0 70 L50 35 L95 65 L150 15 L205 60 L255 30 L300 55 L340 40 L340 120 Z"
                style={{ fill: 'var(--mantine-color-violet-9)' }}
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={20} depth={1.2} pos="absolute" left={-24} right={-24} bottom={-24}>
            <svg viewBox="0 0 340 150" width="100%" height={150} preserveAspectRatio="none" style={{ display: 'block' }}>
              <path
                d="M0 150 L0 60 L70 25 L130 70 L195 20 L260 65 L340 35 L340 150 Z"
                style={{ fill: 'var(--mantine-color-dark-8)' }}
              />
            </svg>
          </Parallax.Layer>
        </Box>

        {/* The text floats 60 px in front of the card, outside the clipping box */}
        <Parallax.Layer depth={0} z={60} pos="absolute" left={0} right={0} bottom={0} p="xl">
          <Title order={3} c="white">
            Above the card
          </Title>
          <Text c="white" size="sm">
            The scene moves on shift; this text floats in front of the card on z.
          </Text>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}
`;

export const layerShiftZ: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
