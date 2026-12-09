// Stand-alone entry for the 'hooks' folder: compositions prehook1 hook1 hook2.
//   node tools/stills.mjs src/sections/hooks/entry.ts <compositionId> <local frames...> --out out/hooks
import {registerRoot} from 'remotion';
import {createElement, Fragment} from 'react';
import {SectionComposition} from '../../lib/sectionRoot';
import Section from './Section';

registerRoot(() => createElement(Fragment, null,
  createElement(SectionComposition, {id: 'prehook1', Comp: Section}),
  createElement(SectionComposition, {id: 'hook1', Comp: Section}),
  createElement(SectionComposition, {id: 'hook2', Comp: Section}),
));
