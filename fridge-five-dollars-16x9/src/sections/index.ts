// Section registry for the master timeline: section id -> the component that owns it.
import type {SectionId} from '../data/timing';
import type {SectionComponent} from '../lib/sectionRoot';
import Opening from './opening/Section';
import Hooks from './hooks/Section';
import Cctv from './cctv/Section';
import Lineup from './lineup/Section';
import Verdict from './verdict/Section';

export const SECTION_COMPONENTS: Record<SectionId, SectionComponent> = {
  intro: Opening,
  verse1: Opening,
  prehook1: Hooks,
  hook1: Hooks,
  verse2: Cctv,
  prehook2: Cctv,
  hook2: Hooks,
  bridge: Lineup,
  hook3: Verdict,
  outro: Verdict,
};
