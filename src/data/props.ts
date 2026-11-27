import type { PropKind, Quad } from '../types';

export const propNames: Partial<Record<PropKind,string>>={
  well:'the pilgrim fountain', torch:'an iron brazier', hearth:'a stone hearth', altar:'the altar of the rose',
  shelf:'a shelf of chronicles', pew:'an oaken pew', chair:'an oaken stool', chest:'a cedar chest',
  pillar:'a carved stone pillar', table:'a table set for supper', crate:'a supply crate', barrel:'an ironbound keg',
  banner:'a banner of the abbey', tapestry:'a woven abbey tapestry', cauldron:'a bubbling cauldron',
  bar:'a well-worn oak counter', bed:'a quilted bed for pilgrims', cart:'a vintner\'s handcart',
  sign:'The Pilgrim Inn', board:'Lost brass key. Ask the warden.', flowers:'a bed of late-blooming asters',
  tree:'an autumn tree', shrub:'a flowering shrub', wall:'a low garden wall'
};
// Bounds are relative to a prop's ground anchor and follow the northwest projection.
export const propBounds: Partial<Record<PropKind,Quad>>={
  well:[-22,-20,45,29], torch:[-10,-28,13,29], hearth:[-25,-32,43,33],
  altar:[-25,-23,34,24], shelf:[-27,-23,28,22], pew:[-24,-18,24,19], chair:[-17,-18,15,19],
  chest:[-15,-17,20,18], pillar:[-23,-23,24,24], table:[-25,-23,34,24],
  crate:[-15,-13,20,14], barrel:[-6,-14,13,16], banner:[-11,-24,23,24],
  tapestry:[-11,-24,23,24], cauldron:[-9,-18,19,20], bar:[-30,-21,44,21],
  bed:[-18,-25,28,26], cart:[-22,-16,37,18], sign:[-17,-25,24,26],
  board:[-16,-23,30,24], flowers:[-20,-18,36,20], shrub:[-12,-12,24,14]
};

