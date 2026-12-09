// The 'hooks' folder: prehook1 (the corkboard breakdown, "Who's Steve?") and the two confrontation hooks (hook1,
// hook2 louder), which share one component.
import React from 'react';
import {SectionProps} from '../../lib/sectionRoot';
import PreHook from './PreHook';
import Confrontation from './Confrontation';

const Section: React.FC<SectionProps> = ({id}) => {
  if (id === 'prehook1') return <PreHook />;
  return <Confrontation loud={id === 'hook2'} />;
};
export default Section;
