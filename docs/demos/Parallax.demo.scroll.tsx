import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { clamp, useViewportSize, useWindowScroll } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { useEffect, useRef, useState } from 'react';

function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const [scroll] = useWindowScroll();
  const { height } = useViewportSize();
  const [rotationX, setRotationX] = useState(0);

  // The card lies flat in the middle of the window and leans as it moves away from it, on every
  // scroll and every resize
  useEffect(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
      setRotationX(clamp(offset / 8, -50, 50));
    }
  }, [scroll.y, height]);

  return (
    <Center ref={ref} h={400}>
      <Parallax w={{ base: '100%', xs: 320 }} radius="lg" initialRotationX={rotationX}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Scroll</Title>
          <Text size="sm" c="dimmed" mt="xs">
            Scroll the page: the card lies flat in the middle of the window and leans as it moves
            away from it.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

const code = `
import { useEffect, useRef, useState } from 'react';
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { clamp, useViewportSize, useWindowScroll } from '@mantine/hooks';

function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const [scroll] = useWindowScroll();
  const { height } = useViewportSize();
  const [rotationX, setRotationX] = useState(0);

  // The card lies flat in the middle of the window and leans as it moves away from it, on every
  // scroll and every resize
  useEffect(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect) {
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
      setRotationX(clamp(offset / 8, -50, 50));
    }
  }, [scroll.y, height]);

  return (
    <Center ref={ref} h={400}>
      <Parallax w={{ base: '100%', xs: 320 }} radius="lg" initialRotationX={rotationX}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Scroll</Title>
          <Text size="sm" c="dimmed" mt="xs">
            Scroll the page: the card lies flat in the middle of the window
            and leans as it moves away from it.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

export const scroll: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
