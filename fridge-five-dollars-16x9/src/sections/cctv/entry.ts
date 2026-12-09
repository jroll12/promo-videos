// Stand-alone entry for the 'cctv' folder: compositions verse2 prehook2.
//   node tools/stills.mjs src/sections/cctv/entry.ts <compositionId> <local frames...> --out out/cctv
import {registerRoot} from 'remotion';
import {createElement, Fragment} from 'react';
import {SectionComposition} from '../../lib/sectionRoot';
import Section from './Section';

registerRoot(() => createElement(Fragment, null,
  createElement(SectionComposition, {id: 'verse2', Comp: Section}),
  createElement(SectionComposition, {id: 'prehook2', Comp: Section}),
));
