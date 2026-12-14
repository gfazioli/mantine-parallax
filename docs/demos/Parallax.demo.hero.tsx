import { Parallax } from '@gfazioli/mantine-parallax';
import { Box, Center, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

// Every color is a Mantine token, so the poster is the same in both color schemes.
// color-mix() with dark.9 makes the deep tones the default palette does not have.
const poster = {
  sky: 'linear-gradient(180deg, color-mix(in srgb, var(--mantine-color-indigo-9), var(--mantine-color-dark-9) 45%) 0%, var(--mantine-color-violet-7) 36%, var(--mantine-color-pink-5) 60%, var(--mantine-color-orange-4) 76%)',
  sun: 'linear-gradient(180deg, var(--mantine-color-yellow-2), var(--mantine-color-orange-4))',
  sunGlow: '0 0 44px 8px color-mix(in srgb, var(--mantine-color-orange-4) 60%, transparent)',
  farRidge: 'var(--mantine-color-grape-9)',
  midRidge: 'color-mix(in srgb, var(--mantine-color-violet-9), var(--mantine-color-dark-9) 40%)',
  nearRidge: 'color-mix(in srgb, var(--mantine-color-indigo-9), var(--mantine-color-dark-9) 70%)',
  rim: 'inset 0 0 0 1px color-mix(in srgb, var(--mantine-color-white) 14%, transparent), inset 0 1px 0 color-mix(in srgb, var(--mantine-color-white) 24%, transparent)',
};

// A scene layer bleeds 12px past the card on every side, so its travel never uncovers an edge
const scene = { pos: 'absolute', inset: -12 } as const;
const drawing = {
  viewBox: '-12 -12 288 396',
  width: '100%',
  height: '100%',
  preserveAspectRatio: 'none',
  display: 'block',
  'aria-hidden': true,
} as const;

function Demo() {
  return (
    <Center w="100%" h={460}>
      <Parallax
        w={264}
        h={372}
        radius="lg"
        threshold={24}
        hoverScale={1.02}
        springEffect
        springStiffness={170}
        springDamping={14}
        glareEffect
        glareType="sheen"
        glareColor="white"
        glareMaxOpacity={0.3}
        shadowEffect
        shadowElevation={14}
      >
        {/* The scene stays inside the card: this box clips it, so its layers use shift */}
        <Box pos="absolute" inset={0} bdrs="lg" bg={poster.sky} style={{ overflow: 'hidden' }}>
          <Parallax.Layer shift={-8} {...scene}>
            <svg {...drawing}>
              <g fill="var(--mantine-color-white)">
                <circle cx="214" cy="34" r="1.4" opacity="0.9" />
                <circle cx="238" cy="78" r="1" opacity="0.7" />
                <circle cx="176" cy="96" r="1.2" opacity="0.8" />
                <circle cx="128" cy="124" r="1" opacity="0.6" />
                <circle cx="44" cy="132" r="1.4" opacity="0.8" />
                <circle cx="78" cy="168" r="1" opacity="0.5" />
                <circle cx="246" cy="138" r="1.2" opacity="0.6" />
                <circle cx="22" cy="196" r="1" opacity="0.5" />
              </g>
            </svg>
            <Box
              pos="absolute"
              left={166}
              top={176}
              w={72}
              h={72}
              bdrs="50%"
              bg={poster.sun}
              style={{ boxShadow: poster.sunGlow }}
            />
          </Parallax.Layer>
          <Parallax.Layer shift={-3} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.farRidge}
                d="M-12 384V246l34-26 26 18 38-40 34 34 30-18 38 30 38-36 26 20 24-12v168z"
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={3} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.midRidge}
                d="M-12 384V280l42-28 32 24 42-36 36 40 36-22 38 30 36-28 26 16v108z"
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={8} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.nearRidge}
                d="M-12 384v-70q72-26 142-4t146-10v84zM34 312l10-40 10 38zM56 308l7-26 7 26zM214 322l8-42 8 42zM232 320l11-54 11 54z"
              />
            </svg>
          </Parallax.Layer>
          <Box pos="absolute" inset={0} bdrs="lg" style={{ boxShadow: poster.rim }} />
        </Box>

        {/* The text floats in front of the card: a layer with z cannot be clipped */}
        <Parallax.Layer depth={0} z={40} pos="absolute" inset={0} p="lg" c="white">
          <Stack h="100%" justify="space-between" gap={0}>
            <div>
              <Text fz="xs" fw={700} tt="uppercase" lts={1.2} c="indigo.1">
                Mantine extension
              </Text>
              <Text fz={40} fw={800} lh={1.1} lts={-0.5}>
                Parallax
              </Text>
            </div>
            <Text fz="sm" fw={500}>
              Hover or drag the card
            </Text>
          </Stack>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Box, Center, Stack, Text } from '@mantine/core';

// Every color is a Mantine token, so the poster is the same in both color schemes.
// color-mix() with dark.9 makes the deep tones the default palette does not have.
const poster = {
  sky: 'linear-gradient(180deg, color-mix(in srgb, var(--mantine-color-indigo-9), var(--mantine-color-dark-9) 45%) 0%, var(--mantine-color-violet-7) 36%, var(--mantine-color-pink-5) 60%, var(--mantine-color-orange-4) 76%)',
  sun: 'linear-gradient(180deg, var(--mantine-color-yellow-2), var(--mantine-color-orange-4))',
  sunGlow: '0 0 44px 8px color-mix(in srgb, var(--mantine-color-orange-4) 60%, transparent)',
  farRidge: 'var(--mantine-color-grape-9)',
  midRidge: 'color-mix(in srgb, var(--mantine-color-violet-9), var(--mantine-color-dark-9) 40%)',
  nearRidge: 'color-mix(in srgb, var(--mantine-color-indigo-9), var(--mantine-color-dark-9) 70%)',
  rim: 'inset 0 0 0 1px color-mix(in srgb, var(--mantine-color-white) 14%, transparent), inset 0 1px 0 color-mix(in srgb, var(--mantine-color-white) 24%, transparent)',
};

// A scene layer bleeds 12px past the card on every side, so its travel never uncovers an edge
const scene = { pos: 'absolute', inset: -12 } as const;
const drawing = {
  viewBox: '-12 -12 288 396',
  width: '100%',
  height: '100%',
  preserveAspectRatio: 'none',
  display: 'block',
  'aria-hidden': true,
} as const;

function Demo() {
  return (
    <Center w="100%" h={460}>
      <Parallax
        w={264}
        h={372}
        radius="lg"
        threshold={24}
        hoverScale={1.02}
        springEffect
        springStiffness={170}
        springDamping={14}
        glareEffect
        glareType="sheen"
        glareColor="white"
        glareMaxOpacity={0.3}
        shadowEffect
        shadowElevation={14}
      >
        {/* The scene stays inside the card: this box clips it, so its layers use shift */}
        <Box pos="absolute" inset={0} bdrs="lg" bg={poster.sky} style={{ overflow: 'hidden' }}>
          <Parallax.Layer shift={-8} {...scene}>
            <svg {...drawing}>
              <g fill="var(--mantine-color-white)">
                <circle cx="214" cy="34" r="1.4" opacity="0.9" />
                <circle cx="238" cy="78" r="1" opacity="0.7" />
                <circle cx="176" cy="96" r="1.2" opacity="0.8" />
                <circle cx="128" cy="124" r="1" opacity="0.6" />
                <circle cx="44" cy="132" r="1.4" opacity="0.8" />
                <circle cx="78" cy="168" r="1" opacity="0.5" />
                <circle cx="246" cy="138" r="1.2" opacity="0.6" />
                <circle cx="22" cy="196" r="1" opacity="0.5" />
              </g>
            </svg>
            <Box
              pos="absolute"
              left={166}
              top={176}
              w={72}
              h={72}
              bdrs="50%"
              bg={poster.sun}
              style={{ boxShadow: poster.sunGlow }}
            />
          </Parallax.Layer>
          <Parallax.Layer shift={-3} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.farRidge}
                d="M-12 384V246l34-26 26 18 38-40 34 34 30-18 38 30 38-36 26 20 24-12v168z"
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={3} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.midRidge}
                d="M-12 384V280l42-28 32 24 42-36 36 40 36-22 38 30 36-28 26 16v108z"
              />
            </svg>
          </Parallax.Layer>
          <Parallax.Layer shift={8} {...scene}>
            <svg {...drawing}>
              <path
                fill={poster.nearRidge}
                d="M-12 384v-70q72-26 142-4t146-10v84zM34 312l10-40 10 38zM56 308l7-26 7 26zM214 322l8-42 8 42zM232 320l11-54 11 54z"
              />
            </svg>
          </Parallax.Layer>
          <Box pos="absolute" inset={0} bdrs="lg" style={{ boxShadow: poster.rim }} />
        </Box>

        {/* The text floats in front of the card: a layer with z cannot be clipped */}
        <Parallax.Layer depth={0} z={40} pos="absolute" inset={0} p="lg" c="white">
          <Stack h="100%" justify="space-between" gap={0}>
            <div>
              <Text fz="xs" fw={700} tt="uppercase" lts={1.2} c="indigo.1">
                Mantine extension
              </Text>
              <Text fz={40} fw={800} lh={1.1} lts={-0.5}>
                Parallax
              </Text>
            </div>
            <Text fz="sm" fw={500}>
              Hover or drag the card
            </Text>
          </Stack>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}
`;

export const hero: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
