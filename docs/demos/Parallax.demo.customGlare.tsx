import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Stack, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import classes from './Parallax.demo.customGlare.module.css';

function Demo() {
  return (
    <Center h={340}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={220}
        p="xl"
        radius="lg"
        threshold={24}
        glareEffect
        glareType="spot"
        glareMaxOpacity={0.9}
        classNames={{ glare: classes.glare }}
        bg="linear-gradient(160deg, var(--mantine-color-dark-5), var(--mantine-color-dark-9))"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="flex-end" h="100%" gap={4}>
          <Title order={3} c="white">
            Custom glare
          </Title>
          <Text c="white" size="sm">
            A warm spot over a holographic foil, drawn by your own CSS.
          </Text>
        </Stack>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Stack, Text, Title } from '@mantine/core';
import classes from './Demo.module.css';

function Demo() {
  return (
    <Center h={340}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={220}
        p="xl"
        radius="lg"
        threshold={24}
        glareEffect
        glareType="spot"
        glareMaxOpacity={0.9}
        classNames={{ glare: classes.glare }}
        bg="linear-gradient(160deg, var(--mantine-color-dark-5), var(--mantine-color-dark-9))"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Stack justify="flex-end" h="100%" gap={4}>
          <Title order={3} c="white">
            Custom glare
          </Title>
          <Text c="white" size="sm">
            A warm spot over a holographic foil, drawn by your own CSS.
          </Text>
        </Stack>
      </Parallax>
    </Center>
  );
}
`;

const cssCode = `
/* The spot glare is the ::before of the glare selector: keep [data-type='spot'] to match the default rule */
.glare[data-type='spot']::before {
  background:
    radial-gradient(circle at 50% 50%, rgb(255 244 214 / 0.7), rgb(255 244 214 / 0) 18%),
    conic-gradient(
      from 0deg at 50% 50%,
      rgb(255 92 168 / 0.22),
      rgb(92 200 255 / 0.22),
      rgb(140 255 160 / 0.22),
      rgb(255 224 102 / 0.22),
      rgb(255 92 168 / 0.22)
    );
}
`;

export const customGlare: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  defaultExpanded: false,
};
