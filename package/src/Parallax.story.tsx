import {
  Badge,
  Box,
  Button,
  Card,
  Center,
  Code,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useIntersection } from '@mantine/hooks';
import React, { useEffect, useRef, useState } from 'react';
import { Parallax, ParallaxProps } from './Parallax';
import { useParallax } from './use-parallax';

export default {
  title: 'Parallax',
  args: {
    disabled: false,
    threshold: 40,
    perspective: 1000,
    initialPerspective: 1000,
    initialRotationX: 0,
    initialRotationY: 0,
    initialRotationZ: 0,
    initialSkewX: 0,
    initialSkewY: 0,
    lightEffect: false,
    lightOverlay: false,
    lightIntensity: 0.2,
    lightSize: 50,
    lightColor: 'rgba(255, 255, 255, .1)',
    lightGradientType: 'radial',
    lightGradientAngle: 0,
    backgroundParallax: false,
    backgroundParallaxThreshold: 0,
    contentParallax: false,
    contentParallaxDistance: 0,
  },
  argTypes: {
    threshold: { control: { type: 'range', min: 2, max: 100, step: 1 } },
    perspective: { control: { type: 'range', min: 0, max: 15000, step: 1 } },
    contentParallaxDistance: {
      control: { type: 'range', min: 0, max: 10, step: 0.01 },
    },
    lightIntensity: {
      control: { type: 'range', min: 0, max: 1, step: 0.01 },
    },
    lightSize: {
      control: { type: 'range', min: 0, max: 100, step: 0.1 },
    },
    backgroundParallaxThreshold: {
      control: { type: 'range', min: -10, max: 10, step: 0.01 },
    },
    lightGradientAngle: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    initialRotationX: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    initialRotationY: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    initialRotationZ: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    initialPerspective: {
      control: { type: 'range', min: 0, max: 15000, step: 1 },
    },
    initialSkewX: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    initialSkewY: {
      control: { type: 'range', min: -360, max: 360, step: 0.1 },
    },
    lightEffect: { control: { type: 'boolean' } },
    disabled: { control: { type: 'boolean' } },
    lightOverlay: { control: { type: 'boolean' } },
    backgroundParallax: { control: { type: 'boolean' } },
    contentParallax: { control: { type: 'boolean' } },
    lightColor: { control: { type: 'color' } },
    lightGradientType: {
      control: { type: 'inline-radio' },
      options: ['radial', 'linear'],
    },
  },
};

export function Simple(props: ParallaxProps) {
  return (
    <Center w="100%" h={300}>
      <Parallax
        {...props}
        p={82}
        bg="tomato"
        styles={{
          root: {
            border: '2px solid green',
          },
          content: {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            boxShadow: '0 0 12px rgba(0, 0, 0, 1)',
          },
        }}
      >
        <Box
          w={300}
          h={200}
          style={{
            position: 'absolute',
            boxShadow: '0 0 12px rgba(0, 0, 0, 1)',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            borderRadius: '16px',
          }}
        />

        <Paper withBorder w={300} h={200} bg="gray" radius={16} p={16}>
          <Title>Parallax</Title>
          <Text>Amazing parallax effect component. Hover to see the effect.</Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

export function Usage(props: ParallaxProps) {
  return (
    <Center w="100%" h={400}>
      <Parallax {...props} w={300} h={200}>
        <Title c="blue">Parallax Card Parallax</Title>
        <Text c="white">Hover to see the effect</Text>
      </Parallax>
    </Center>
  );
}

export function Background(props: ParallaxProps) {
  return (
    <Center w="100%" h={400}>
      <Parallax {...props} w={300} h={200} backgroundImage="https://picsum.photos/500/400?random=2">
        <Title c="blue">Parallax Card Parallax</Title>
        <Text c="white">Hover to see the effect</Text>
      </Parallax>
    </Center>
  );
}

export function Shadow(props: ParallaxProps) {
  return (
    <Center w="100%" h={400}>
      <Parallax
        {...props}
        w={300}
        h={200}
        style={{
          backgroundColor: 'rgba(255,255,255, 1)',
        }}
      >
        <Title data-shadow c="blue">
          Parallax Card Parallax
        </Title>
        <Text c="tomato">Hover to see the effect</Text>
      </Parallax>
    </Center>
  );
}

export function Complex(props: ParallaxProps) {
  return (
    <Center w="100%" h={400}>
      <Parallax {...props} backgroundImage="https://picsum.photos/id/2/400/300" w={300} h={200}>
        <Title c="blue">Parallax Card Parallax</Title>
        <Text c="white">Hover to see the effect</Text>
        <Button color="blue" radius="md" mt="md">
          Click me
        </Button>
      </Parallax>
    </Center>
  );
}

export function CardExample(props: ParallaxProps) {
  return (
    <Center w="100%" h={500}>
      <Parallax w={300} {...props}>
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Card.Section>
            <Image
              src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-8.png"
              height={160}
              alt="Norway"
            />
          </Card.Section>

          <Group justify="space-between" mt="md" mb="xs">
            <Text fw={500}>Norway Fjord Adventures</Text>
            <Badge color="pink">On Sale</Badge>
          </Group>

          <Text size="sm" c="dimmed">
            With Fjord Tours you can explore more of the magical fjord landscapes with tours and
            activities on and around the fjords of Norway
          </Text>

          <Button color="blue" fullWidth mt="md" radius="md">
            Book classic tour now
          </Button>
        </Card>
      </Parallax>
    </Center>
  );
}

export function Nested(props: ParallaxProps) {
  return (
    <div style={{ padding: '2rem', display: 'block' }}>
      <Parallax
        {...props}
        w={300}
        h={200}
        style={{
          backgroundColor: 'rgba(0, 0, 0, 1)',
        }}
      >
        <Title c="blue">Parallax Card Parallax</Title>
        <Text c="white">Hover to see the effect</Text>
        <Parallax
          {...props}
          w={300}
          h={200}
          style={{
            backgroundColor: 'rgba(255, 0, 0, 1)',
          }}
        >
          <Title c="blue">Parallax Card Parallax</Title>
          <Text c="white">Hover to see the effect</Text>
        </Parallax>
      </Parallax>
    </div>
  );
}

function PresentationCard() {
  const random = Math.floor(Math.random() * 8) + 1;

  return (
    <Card
      shadow="xl"
      padding="lg"
      radius="md"
      withBorder
      style={{
        boxShadow: '12px 6px 6px 6px rgba(0, 0, 0, 0.3)',
      }}
    >
      <Card.Section>
        <Image
          src={`https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-${random}.png`}
          height={160}
          alt="Norway"
        />
      </Card.Section>

      <Group justify="space-between" mt="md" mb="xs">
        <Text fw={500}>Norway Fjord Adventures</Text>
        <Badge color="pink">On Sale</Badge>
      </Group>

      <Text size="sm" c="dimmed">
        With Fjord Tours you can explore more of the magical fjord landscapes with tours and
        activities on and around the fjords of Norway
      </Text>

      <Button color="blue" fullWidth mt="md" radius="md">
        Book classic tour now
      </Button>
    </Card>
  );
}

export function Presentation() {
  const { ref, entry } = useIntersection({
    // root: containerRef.current,
    // threshold: 1,
  });

  const presentationProps = {
    initialRotationX: 60,
    initialSkewX: -30,
    initialSkewY: 30,
    initialPerspective: 10000,
    disabled: true,
  };

  return (
    <Box h={3000}>
      <p>{entry ? 'In view' : 'Out of view'}</p>
      <Stack ref={ref} w="100%" h={500} align="center">
        <Parallax
          w={400}
          {...presentationProps}
          style={{ position: 'absolute', top: entry ? 160 : 0 }}
        >
          <PresentationCard />
        </Parallax>
        <Parallax
          w={400}
          {...presentationProps}
          style={{ position: 'absolute', top: entry ? 80 : 0 }}
        >
          <PresentationCard />
        </Parallax>
        <Parallax w={400} {...presentationProps} style={{ position: 'absolute', top: 0 }}>
          <PresentationCard />
        </Parallax>
      </Stack>
    </Box>
  );
}

/* 4.1.0 features, one story each */

const plainCard = {
  radius: 'lg',
  threshold: 24,
  bg: 'var(--mantine-color-default)',
  bd: '1px solid var(--mantine-color-default-border)',
} as const;

function Label({ title, note }: { title: React.ReactNode; note?: React.ReactNode }) {
  return (
    <Stack justify="center" align="center" h="100%" p="md" gap={4}>
      <Text fw={600} ta="center">
        {title}
      </Text>
      {note && (
        <Text size="xs" c="dimmed" ta="center">
          {note}
        </Text>
      )}
    </Stack>
  );
}

export function TrackWindow() {
  return (
    <Stack gap="xl" p="xl">
      <Text c="dimmed">Move the pointer anywhere on the page.</Text>
      <SimpleGrid cols={3} spacing="xl" maw={900}>
        <Parallax {...plainCard} h={180} trackWindow>
          <Label title="trackWindow" note="Edge angle as soon as the pointer leaves the card" />
        </Parallax>
        <Parallax {...plainCard} h={180} trackWindow="viewport">
          <Label title='trackWindow="viewport"' note="Turns gradually across the page" />
        </Parallax>
        <Parallax {...plainCard} h={180} trackWindow resetOnLeave={false} springEffect>
          <Label
            title="trackWindow + spring"
            note="resetOnLeave={false}: keeps the pose when the pointer leaves the window"
          />
        </Parallax>
      </SimpleGrid>
    </Stack>
  );
}

export function HoverTransitionDuration() {
  return (
    <SimpleGrid cols={3} spacing="xl" p="xl" maw={900}>
      <Parallax {...plainCard} h={180} hoverTransitionDuration={0}>
        <Label title="hoverTransitionDuration={0}" note="Follows the pointer with no transition" />
      </Parallax>
      <Parallax {...plainCard} h={180}>
        <Label title="Default" note="A third of transitionDuration: 100 ms" />
      </Parallax>
      <Parallax {...plainCard} h={180} hoverTransitionDuration={400} glareEffect glareType="spot">
        <Label title="hoverTransitionDuration={400}" note="Slow moves, card, layers and glare" />
      </Parallax>
    </SimpleGrid>
  );
}

export function EnterTransitionDuration() {
  return (
    <SimpleGrid cols={3} spacing="xl" p="xl" maw={900}>
      <Parallax {...plainCard} threshold={40} h={220}>
        <Label title="Unset" note="Enter near an edge: the card snaps to the edge angle" />
      </Parallax>
      <Parallax {...plainCard} threshold={40} h={220} enterTransitionDuration={250}>
        <Label title="enterTransitionDuration={250}" note="The first move eases in" />
      </Parallax>
      <Parallax {...plainCard} threshold={40} h={220} enterTransitionDuration={600}>
        <Label title="enterTransitionDuration={600}" />
      </Parallax>
    </SimpleGrid>
  );
}

export function PerspectiveString() {
  return (
    <SimpleGrid
      cols={4}
      spacing="xl"
      p="xl"
      maw={1100}
      style={{ '--card-perspective': '300px' } as React.CSSProperties}
    >
      <Parallax {...plainCard} h={200} threshold={40}>
        <Label title="perspective={1000}" note="A number is px" />
      </Parallax>
      <Parallax {...plainCard} h={200} threshold={40} perspective="40rem">
        <Label title='perspective="40rem"' />
      </Parallax>
      <Parallax {...plainCard} h={200} threshold={40} perspective="50vw">
        <Label title='perspective="50vw"' />
      </Parallax>
      <Parallax
        {...plainCard}
        h={200}
        threshold={40}
        perspective="var(--card-perspective)"
        initialPerspective="var(--card-perspective)"
        initialRotationY={20}
      >
        <Label title="var(--card-perspective)" note="300px from a parent, at rest too" />
      </Parallax>
    </SimpleGrid>
  );
}

export function OnHoverChange() {
  const [hovering, setHovering] = useState(false);
  const [hoverChanges, setHoverChanges] = useState(0);
  const [mouseLeaves, setMouseLeaves] = useState(0);

  return (
    <Stack align="center" gap="md" p="xl">
      <Parallax
        {...plainCard}
        threshold={60}
        w={320}
        h={200}
        keyboardEnabled
        onHoverChange={(value) => {
          setHovering(value);
          setHoverChanges((count) => count + 1);
        }}
        onMouseLeave={() => setMouseLeaves((count) => count + 1)}
      >
        <Label
          title={hovering ? 'Active' : 'Idle'}
          note="Hover still near an edge, Tab in and out, or touch"
        />
      </Parallax>
      <Code>
        onHoverChange calls: {hoverChanges} · onMouseLeave on the tilting card: {mouseLeaves}
      </Code>
    </Stack>
  );
}

export function Attributes() {
  const ref = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<string[]>([]);

  useEffect(() => {
    const nodes = ref.current?.querySelectorAll('[data-testid]') ?? [];
    setFound(Array.from(nodes, (node) => node.getAttribute('data-testid') ?? ''));
  }, []);

  return (
    <Stack ref={ref} align="center" gap="md" p="xl">
      <Parallax
        {...plainCard}
        w={320}
        h={200}
        lightEffect
        glareEffect
        attributes={{
          wrapper: { 'data-testid': 'wrapper' },
          root: { 'data-testid': 'root' },
          content: { 'data-testid': 'content' },
          light: { 'data-testid': 'light' },
          glare: { 'data-testid': 'glare' },
          layer: { 'data-testid': 'layer', 'aria-hidden': true },
        }}
      >
        <Parallax.Layer depth={0.5}>
          <Label title="attributes" note="Every selector gets its data-testid" />
        </Parallax.Layer>
      </Parallax>
      <Code>data-testid found: {found.join(', ') || 'none'}</Code>
    </Stack>
  );
}

export function LayerStylesApi() {
  const layerRef = useRef<HTMLDivElement>(null);
  const [className, setClassName] = useState('');

  useEffect(() => {
    setClassName(layerRef.current?.className ?? '');
  }, []);

  return (
    <Stack align="center" gap="md" p="xl">
      <Parallax
        {...plainCard}
        w={320}
        h={220}
        p="lg"
        styles={{ layer: { outline: '1px dashed var(--mantine-color-blue-filled)' } }}
      >
        <Parallax.Layer depth={0.4}>
          <Text>Styled from the parent: blue outline</Text>
        </Parallax.Layer>
        <Parallax.Layer
          ref={layerRef}
          depth={1}
          mt="md"
          styles={{ layer: { outline: '1px dashed var(--mantine-color-red-filled)' } }}
        >
          <Text>Styled on the layer: red outline wins</Text>
        </Parallax.Layer>
      </Parallax>
      <Code>typed ref className: {className}</Code>
    </Stack>
  );
}

export function LayerShiftAndZ() {
  return (
    <Center p="xl">
      <Parallax w={300} h={380} radius="lg" threshold={24}>
        {/* The scene moves on shift, inside a box that clips it; each layer is positioned itself */}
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
            depth={0.6}
            pos="absolute"
            top={64}
            left="calc(50% - 40px)"
            w={80}
            h={80}
            bg="radial-gradient(circle, var(--mantine-color-yellow-1), var(--mantine-color-orange-5))"
            style={{ borderRadius: '50%' }}
          />
          <Parallax.Layer
            shift={20}
            depth={1.2}
            pos="absolute"
            left={-24}
            right={-24}
            bottom={-24}
            h={140}
            bg="var(--mantine-color-dark-8)"
          />
        </Box>
        <Parallax.Layer z={60} pos="absolute" left={0} right={0} bottom={0} p="xl">
          <Title order={3} c="white">
            z={60}
          </Title>
          <Text c="white" size="sm">
            In front of the card plane; the scene stays inside on shift.
          </Text>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}

const gradientCard = {
  radius: 'lg',
  threshold: 24,
  glareEffect: true,
  glareMaxOpacity: 0.8,
  bg: 'linear-gradient(135deg, var(--mantine-color-indigo-6), var(--mantine-color-grape-6))',
  c: 'white',
} as const;

export function GlareTypes() {
  return (
    <SimpleGrid cols={3} spacing="xl" p="xl" maw={900}>
      <Parallax {...gradientCard} h={220} glareType="band">
        <Label title='glareType="band"' note="Turns with the pointer" />
      </Parallax>
      <Parallax {...gradientCard} h={220} glareType="spot">
        <Label title='glareType="spot"' note="Follows the pointer" />
      </Parallax>
      <Parallax {...gradientCard} h={220} glareType="sheen">
        <Label title='glareType="sheen"' note="Keeps its angle, slides with the rotation" />
      </Parallax>
    </SimpleGrid>
  );
}

export function LightTransform() {
  const restHidden = { '--parallax-light-rest-opacity': 0 };

  return (
    <SimpleGrid cols={4} spacing="xl" p="xl" maw={1100}>
      <Parallax {...gradientCard} glareEffect={false} h={220} lightEffect lightOverlay>
        <Label title="background" note="Redrawn every frame, jumps back on leave" />
      </Parallax>
      <Parallax
        {...gradientCard}
        glareEffect={false}
        h={220}
        lightEffect
        lightOverlay
        lightMotion="transform"
      >
        <Label title="transform" note="Glides back on leave, visible at rest" />
      </Parallax>
      <Parallax
        {...gradientCard}
        glareEffect={false}
        h={220}
        lightEffect
        lightOverlay
        lightMotion="transform"
        style={restHidden}
      >
        <Label title="transform, rest opacity 0" note="Fades in on enter, out in place" />
      </Parallax>
      <Parallax
        {...gradientCard}
        glareEffect={false}
        h={220}
        lightEffect
        lightOverlay
        lightMotion="transform"
        lightGradientType="linear"
        lightGradientAngle={45}
        style={restHidden}
      >
        <Label title="transform, linear" note="Moves along the gradient line" />
      </Parallax>
    </SimpleGrid>
  );
}

function ElevationRow({ surface }: { surface: string }) {
  return (
    <SimpleGrid cols={3} spacing={48}>
      <Parallax radius="lg" threshold={24} h={180} bg={surface} shadowEffect>
        <Label title="shadowElevation={0}" note="One shadow around the card" />
      </Parallax>
      <Parallax radius="lg" threshold={24} h={180} bg={surface} shadowEffect shadowElevation={14}>
        <Label title="shadowElevation={14}" />
      </Parallax>
      <Parallax radius="lg" threshold={24} h={180} bg={surface} shadowEffect shadowElevation={28}>
        <Label title="shadowElevation={28}" />
      </Parallax>
    </SimpleGrid>
  );
}

export function ShadowElevation() {
  return (
    <Stack gap={0} maw={1000}>
      {/* The shadow colors use light-dark(): each row sets its own color-scheme, whatever the
          toolbar's theme */}
      <Box
        p={48}
        bg="var(--mantine-color-white)"
        c="var(--mantine-color-black)"
        style={{ colorScheme: 'light' }}
      >
        <ElevationRow surface="var(--mantine-color-white)" />
      </Box>
      <Box
        p={48}
        bg="var(--mantine-color-dark-7)"
        c="var(--mantine-color-dark-0)"
        data-mantine-color-scheme="dark"
        style={{ colorScheme: 'dark' }}
      >
        <ElevationRow surface="var(--mantine-color-dark-7)" />
      </Box>
    </Stack>
  );
}

export function FocusRing() {
  return (
    <Stack align="center" gap="md" p="xl">
      <style>{`
        .story-focus-wrapper:focus-visible { outline: none; }
        .story-focus-wrapper:focus-visible > .story-focus-root {
          outline: 2px solid var(--mantine-primary-color-filled);
          outline-offset: calc(0.125rem * var(--mantine-scale));
        }
      `}</style>
      <SimpleGrid cols={2} spacing="xl" w={680}>
        <Parallax {...plainCard} h={180} keyboardEnabled>
          <Label title="Default" note="The browser rings the untilted wrapper" />
        </Parallax>
        <Parallax
          {...plainCard}
          h={180}
          keyboardEnabled
          glareEffect
          glareType="spot"
          classNames={{ wrapper: 'story-focus-wrapper', root: 'story-focus-root' }}
        >
          <Label
            title="wrapper recipe"
            note="The ring follows the card; arrow keys move the glare"
          />
        </Parallax>
      </SimpleGrid>
    </Stack>
  );
}

export function TouchActionPanY() {
  return (
    <Stack gap="md" p="md" maw={420}>
      <Text c="dimmed" size="sm">
        On a phone: a vertical swipe on a pan-y card scrolls the page, a horizontal drag tilts it.
        The last card keeps the default, touch-action none.
      </Text>
      {Array.from({ length: 8 }, (_, index) => (
        <Parallax key={index} {...plainCard} h={140} touchAction="pan-y">
          <Label title={`touchAction="pan-y" #${index + 1}`} />
        </Parallax>
      ))}
      <Parallax {...plainCard} h={140}>
        <Label title="Default: touch-action none" note="A swipe that starts here does not scroll" />
      </Parallax>
    </Stack>
  );
}

export function ReducedMotionFeedback() {
  return (
    <Stack gap="md" p="xl">
      <Text c="dimmed" size="sm">
        Turn on Reduce motion in the system settings, then hover, touch or Tab into each card.
      </Text>
      <SimpleGrid cols={2} spacing={48} w={680}>
        <Parallax
          {...plainCard}
          h={200}
          keyboardEnabled
          glareEffect
          glareType="spot"
          shadowEffect
          shadowElevation={14}
        >
          <Label title="Default" note="Inert under reduced motion" />
        </Parallax>
        <Parallax
          {...plainCard}
          h={200}
          keyboardEnabled
          glareEffect
          glareType="spot"
          shadowEffect
          shadowElevation={14}
          reducedMotionFeedback
        >
          <Label
            title="reducedMotionFeedback"
            note="Glare fades in, shadow deepens, nothing moves"
          />
        </Parallax>
      </SimpleGrid>
    </Stack>
  );
}

export function UseParallaxPlainMarkup() {
  const { ref, rotateX, rotateY, isActive, isPointerOver, source, pointerX, pointerY } =
    useParallax<HTMLDivElement>({ threshold: 24, keyboardEnabled: true, springEffect: true });

  return (
    <Stack align="center" gap="md" p="xl">
      <Box ref={ref} tabIndex={0} w={300} style={{ perspective: '800px', touchAction: 'none' }}>
        <Box
          h={180}
          p="xl"
          bdrs="lg"
          bg="var(--mantine-color-default)"
          bd="1px solid var(--mantine-color-default-border)"
          style={{ transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)` }}
        >
          <Text fw={600}>Plain markup</Text>
          <Text size="sm" c="dimmed">
            useParallax with the spring: no Parallax component.
          </Text>
        </Box>
      </Box>
      <Code block>
        {JSON.stringify(
          {
            rotateX: Math.round(rotateX * 10) / 10,
            rotateY: Math.round(rotateY * 10) / 10,
            isActive,
            isPointerOver,
            source,
            pointerX: Math.round(pointerX),
            pointerY: Math.round(pointerY),
          },
          null,
          2
        )}
      </Code>
    </Stack>
  );
}
